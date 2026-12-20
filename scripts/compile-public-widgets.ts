import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const Ajv2020 = require('ajv/dist/2020.js').default as typeof import('ajv/dist/2020.js').Ajv2020;
const addFormats = require('ajv-formats') as (ajv: InstanceType<typeof Ajv2020>) => void;
const canonicalize = require('canonicalize') as (value: unknown) => string | undefined;

interface WidgetNode {
  id:string;widget_type:string;world_slug:string;category:string;
  i18n:Record<string,{dir:string;title:string;summary:string;aria_label?:string}>;
  provenance:{prov_entity:string;prov_activity:string;prov_agent:string;source_url:string;capture_date:string;event_date:string|null;verification_tier:string;sha256:string;c2pa_manifest:string;evidence_path:string};
  clearance:{reviewer_signoff:{approved_sha256:string;approved_record_sha256:string}};
  render_policy:{public_emit:boolean;expose_hashes_in_drawer:boolean;fallback_anchor:string};
  entity_boundary:{owner_entity:string;lifecycle_framing:string};
}
interface MasterManifest {widgets:WidgetNode[];release_gate:{target_branch:string}}
const schemaURL = new URL('../schemas/7ya-widget-manifest.schema.json', import.meta.url);
const digest = (bytes: string | Buffer) => createHash('sha256').update(bytes).digest('hex');
const jcs = (value: unknown) => {
  const result = canonicalize(value);
  if (typeof result !== 'string') throw new Error('JCS serialization failed');
  return result;
};
const inside = (root: string, child: string) => {
  const relative = path.relative(root,child);
  return relative !== '' && !relative.startsWith('..'+path.sep) && relative !== '..' && !path.isAbsolute(relative);
};
export async function compilePublicWidgets(masterPath: string, privateRoot: string, expectedBranch?:string) {
  const schema = JSON.parse(await fs.readFile(schemaURL,'utf8'));
  const ajv = new Ajv2020({strict:true,allErrors:true});
  addFormats(ajv);
  const validate = ajv.compile<MasterManifest>(schema);
  const base = await fs.realpath(privateRoot);
  const masterFile = await fs.realpath(masterPath);
  if (!inside(base,masterFile)) throw Error('Master must be under private root');
  const master = JSON.parse(await fs.readFile(masterFile,'utf8'));
  if (!validate(master)) throw Error('Manifest validation failed: '+(validate.errors??[]).map(e=>e.instancePath+' '+e.keyword).join('; '));
  if(expectedBranch && master.release_gate.target_branch !== expectedBranch) throw Error('Manifest target branch mismatch');
  const ids = new Set<string>();
  const widgets = [];
  for (const node of master.widgets) {
    if (ids.has(node.id)) throw Error('Duplicate widget ID');
    ids.add(node.id);
    if (node.render_policy.public_emit !== true) continue;
    const p = node.provenance, c = node.clearance, r = node.render_policy;
    if (c.reviewer_signoff.approved_sha256 !== p.sha256) throw Error('Approval digest mismatch');
    const evidence = await fs.realpath(path.resolve(base,p.evidence_path));
    if (!inside(base,evidence)) throw Error('Evidence outside private root');
    const stat = await fs.stat(evidence);
    if (!stat.isFile() || stat.size === 0) throw Error('Missing or empty evidence');
    if (digest(await fs.readFile(evidence)) !== p.sha256) throw Error('Evidence digest mismatch');
    const url = new URL(p.source_url);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw Error('Source URL requires explicit clean public URL');
    // Explicit projection: no master file paths, private review notes or reviewer identity.
    const provenance = {
      prov_entity:p.prov_entity,prov_activity:p.prov_activity,prov_agent:p.prov_agent,
      source_url:p.source_url,capture_date:p.capture_date,event_date:p.event_date,
      verification_tier:p.verification_tier,c2pa_manifest:p.c2pa_manifest,
      ...(r.expose_hashes_in_drawer ? {sha256:p.sha256} : {})
    };
    const record = {
      id:node.id,widget_type:node.widget_type,world_slug:node.world_slug,category:node.category,
      i18n:Object.fromEntries(['he','en','ru','ar'].map(l=>{
        const t=node.i18n[l];return [l,{dir:t.dir,title:t.title,summary:t.summary,...(t.aria_label?{aria_label:t.aria_label}:{})}];
      })),
      provenance,clearance:{status:'CLEARED_PUBLIC',privacy_cleared:true},
      render_policy:{public_emit:true,expose_hashes_in_drawer:r.expose_hashes_in_drawer,fallback_anchor:r.fallback_anchor},
      entity_boundary:{owner_entity:node.entity_boundary.owner_entity,lifecycle_framing:node.entity_boundary.lifecycle_framing}
    };
    const recordDigest = digest(jcs(record));
    if(c.reviewer_signoff.approved_record_sha256 !== recordDigest) throw Error('Approved record digest mismatch');
    widgets.push({...record,record_jcs_sha256:recordDigest});
  }
  const publicBody = {schema_version:'1.0.0',widgets};
  return { ...publicBody, public_jcs_sha256:digest(jcs(publicBody)) };
}
export async function writePublicWidgets(output: string, projection: Awaited<ReturnType<typeof compilePublicWidgets>>) {
  const target = path.join(output,'data','widgets.public.json');
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.writeFile(target,jcs(projection)+'\n',{encoding:'utf8',flag:'wx'});
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [master,privateRoot,output] = process.argv.slice(2);
  if (!master || !privateRoot || !output) throw Error('Usage: compile-public-widgets.ts MASTER PRIVATE_ROOT NEW_OUTPUT');
  await writePublicWidgets(output,await compilePublicWidgets(master,privateRoot));
}
