// Read-only release identity gate; requires an exact intended commit, not a branch name.
// Usage: node scripts/check-deployed-revision.mjs <full-sha> [origin ...]
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export function validateRevision(meta, expected) {
  const errors = [];
  if (meta?.artifact !== '7ya-static-site') errors.push('unexpected artifact');
  if (meta?.provider !== 'cloudflare-pages') errors.push('unexpected provider');
  if (meta?.source_commit !== expected) errors.push('source_commit mismatch');
  return errors;
}

export async function verifyOrigins(expected, origins, fetcher = fetch) {
  if (!/^[a-f0-9]{40}$/.test(expected)) throw new Error('Expected a full 40-character Git SHA');
  return Promise.all(origins.map(async origin => {
    const url = new URL('/deploy-meta.json', origin);
    if (url.protocol !== 'https:') throw new Error('HTTPS origins required');
    url.searchParams.set('release_probe', randomUUID());
    try {
      const response = await fetcher(url, {
        cache:'no-store', redirect:'error',
        headers:{'Cache-Control':'no-cache, no-store',Pragma:'no-cache'},
        signal:AbortSignal.timeout(15000)
      });
      if (!response.ok) throw new Error('HTTP '+response.status);
      const meta = await response.json();
      const errors = validateRevision(meta, expected);
      return {origin:url.origin,status:response.status,expected,observed:meta?.source_commit??null,errors};
    } catch (error) {
      return {origin:url.origin,expected,observed:null,errors:[String(error)]};
    }
  }));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [expected, ...requested] = process.argv.slice(2);
  const origins = requested.length ? requested : ['https://7ya.io','https://7ya-io.pages.dev'];
  const result = await verifyOrigins(expected, origins);
  console.log(JSON.stringify({checked_at:new Date().toISOString(),results:result},null,2));
  if (result.some(item=>item.errors.length)) process.exitCode = 1;
}
