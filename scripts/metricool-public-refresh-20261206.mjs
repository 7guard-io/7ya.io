// Build only. A missing or partial provider export must never erase the last valid snapshot.
import { readFileSync, readdirSync } from 'node:fs';
const load = date => JSON.parse(readFileSync(new URL(
  '../knowledge/metricool-public-tiktok-snapshot-' + date + '.json', import.meta.url
), 'utf8'));
// Only checked-in snapshots are considered. The December 10 list pins the
// public identities. One additional dated file updates every projection.
const previous = load('20261210');
const dates = readdirSync(new URL('../knowledge/', import.meta.url))
  .flatMap(name=>name.match(/^metricool-public-tiktok-snapshot-(\d{8})\.json$/)?.slice(1) || [])
  .filter(date=>date >= '20261213').sort();
if (dates[0] !== '20261213') throw Error('Missing approved TikTok snapshot');
const latest = dates.at(-1);
const current = load(latest);
if (current.retrieved_at?.replaceAll('-', '') !== latest) throw Error('TikTok snapshot date mismatch');

export function reviewedCounters(next, prior) {
  const date = next.retrieved_at;
  const valid = d => /^\d{4}-\d\d-\d\d$/.test(d) && new Date(d).toISOString().slice(0,10) === d;
  if (!valid(date) || !valid(prior.retrieved_at) || date <= prior.retrieved_at) throw Error('Invalid observation date');
  if (next.schema_version!==1 || next.source!==prior.source || next.policy!==prior.policy ||
      Object.keys(next).some(k=>!['schema_version','retrieved_at','source','policy','records','query_period'].includes(k)) ||
      !Array.isArray(next.query_period) || next.query_period.length!==2 || !valid(next.query_period[0]) ||
      next.query_period[0]>date || next.query_period[1]!==date) throw Error('Invalid snapshot metadata');
  const allowed = new Set(prior.records.map(r => r.url));
  if (allowed.size!==118 || allowed.size!==prior.records.length) throw Error('Invalid TikTok allowlist');
  const result = new Map();
  for (const row of next.records) {
    const id = /^https:\/\/www\.tiktok\.com\/@igor\.vepretski\/video\/(\d{18,20})$/.exec(row.url)?.[1];
    if (!id || !allowed.delete(row.url) || row.metric_as_of !== date ||
        row.metric_source !== 'TikTok via Metricool' || Object.keys(row).some(k =>
          !['url','metric_as_of','metric_source','metrics'].includes(k))) throw Error('Unapproved TikTok observation');
    const keys = ['views','likes','comments','shares'];
    if (!row.metrics || Object.keys(row.metrics).length !== keys.length || keys.some(k =>
      !Number.isSafeInteger(row.metrics[k]) || row.metrics[k] < 0)) throw Error('Invalid TikTok counters');
    result.set(id, row.metrics);
  }
  if (!result.size || allowed.size) throw Error('Incomplete TikTok coverage');
  return result;
}
const byId = reviewedCounters(current, previous);
export const snapshotDate = current.retrieved_at;

export function refreshPublishedTikTok(records) {
  return records.map(row=>{
    const metrics=byId.get(row.id);
    if(!metrics||row.platform!=='TikTok'||row.source!=='TikTok via Metricool'||row.owned===false||row.private===true||row.archive_only===true||row.asOf>=snapshotDate||row.url!=='https://www.tiktok.com/@igor.vepretski/video/'+row.id)return row;
    return {...row,asOf:snapshotDate,metrics:{...metrics}};
  });
}

// Shared public projection adapter: update only an already-selected owned public post.
export function refreshPublicSocialMetric(row) {
  if(row.platform!=='TikTok'||row.owned!==true||row.private===true||row.archive_only===true||row.metric_as_of>=snapshotDate)return row;
  const id=String(row.url||'').match(/^https:\/\/www\.tiktok\.com\/@igor\.vepretski\/video\/(\d{18,20})$/)?.[1];
  const metrics=byId.get(id);
  return metrics?{...row,metric_as_of:snapshotDate,metric_source:'TikTok via Metricool',metrics:{...metrics}}:row;
}

// Legacy editorial cards are projected from the same snapshot, not copied counters.
const hiphopId='7638959410114546965';
const cardLabels={
  he:['צפיות','לייקים','תגובות','שיתופים','לסרטון המקורי'],
  en:['views','likes','comments','shares','Original video'],
  ru:['просмотров','лайков','комментариев','репостов','Оригинальное видео'],
  ar:['مشاهدات','إعجابات','تعليقات','مشاركات','الفيديو الأصلي']
};
export function projectLegacyTikTokCard(html,locale,route) {
  const labels=cardLabels[locale],metrics=byId.get(hiphopId);
  if(!labels||!metrics||!['','media'].includes(route))throw Error('Unsupported Metricool card projection');
  const fmt=new Intl.NumberFormat(locale);
  const summary=['views','likes','comments','shares'].map((k,i)=>fmt.format(metrics[k])+' '+labels[i]).join(' · ');
  const stamp='Metricool · '+snapshotDate;
  const card=/<a\b[^>]*\bhref="https:\/\/www\.tiktok\.com\/@igor\.vepretski\/video\/7638959410114546965"[^>]*>[\s\S]*?<\/a>/g;
  let count=0;
  const next=html.replace(card,m=>{
    if(!m.includes('<h3>#7YA × HIP-HOP</h3>'))return m;
    const pattern=route===''?/<p>[^<]*<\/p>\s*<b>[^<]*<\/b>/:/<span class="metric">[^<]*<\/span>\s*<b>[^<]*<\/b>/;
    if(!pattern.test(m))throw Error('Missing legacy metric markup: '+locale+'/'+route);
    count++;
    const replacement=route===''?'<p data-metricool-card>'+summary+' · '+stamp+'</p><b>'+labels[4]+' ↗</b>':'<span class="metric" data-metricool-card>'+summary+'</span><b>'+stamp+' ↗</b>';
    return m.replace(pattern,()=>replacement);
  });
  if(count!==1)throw Error('Expected one legacy Metricool card: '+locale+'/'+route+'; found '+count);
  return next;
}
