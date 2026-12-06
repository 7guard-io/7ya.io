#!/usr/bin/env bash
set -euo pipefail
base="${1:?Usage: run-browser-qa.sh HTTPS_ORIGIN EXPECTED_DEPLOYED_SHA [OUTPUT_DIR]}"
expected="${2:?Expected full 40-character deployed commit SHA required}"
output="${3:-${QA_OUTPUT:-/qa/evidence}}"
# Public first-party canonical and Cloudflare Pages origins only; no private Command.
node --input-type=module -e '
const u=new URL(process.argv[1]);
if(u.protocol!=="https:"||u.username||u.password||u.port||u.pathname!=="/"||u.search||u.hash||!(u.hostname==="7ya.io"||u.hostname==="7ya-io.pages.dev"||/^[a-z0-9-]+\.7ya-io\.pages\.dev$/.test(u.hostname))) throw Error("Expected a first-party public HTTPS origin");
if(!/^[a-f0-9]{40}$/.test(process.argv[2])) throw Error("Expected full deployed Git SHA");
' "$base" "$expected"
mkdir -p "$output"
output="$(cd "$output" && pwd -P)"
cd "$(dirname "$0")"
node check-deployed-revision.mjs "$expected" "$base" > "$output/revision-before.json"
status=0
node check-browser-acceptance.mjs "$base" "$output" || status=$?
node check-deployed-revision.mjs "$expected" "$base" > "$output/revision-after.json" || status=1
echo "Browser QA exit status: $status. Evidence directory: $output"
exit "$status"
