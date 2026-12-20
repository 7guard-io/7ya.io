/** WCAG 2.2 contrast assertions on the real token pairs used by the drawer. */
const TOKENS = {
  obsidian: "#0e1210",
  obsidianRaised: "#151b17",
  obsidianLine: "#2a342d",
  obsidianEdge: "#5a645e",
  archival: "#f2efe6",
  archivalMuted: "#b9c0b6",
  hazard: "#ff5a1f",
  hazardInk: "#0b0c0b",
  verified: "#7ef0a8",
  alertBg: "#241309",
  codeBg: "#10140f",
  statusOkBg: "#18251c",
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const lum = (h) => {
  const [r, g, b] = hex(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

const checks = [
  ["body text: archival on obsidian", TOKENS.archival, TOKENS.obsidian, 4.5],
  ["body text: archival on raised panel", TOKENS.archival, TOKENS.obsidianRaised, 4.5],
  ["muted text: archivalMuted on raised", TOKENS.archivalMuted, TOKENS.obsidianRaised, 4.5],
  ["kicker: hazard on raised", TOKENS.hazard, TOKENS.obsidianRaised, 4.5],
  ["primary button ink: hazardInk on hazard", TOKENS.hazardInk, TOKENS.hazard, 4.5],
  ["alert body: archival on alertBg", TOKENS.archival, TOKENS.alertBg, 4.5],
  ["alert label: hazard on alertBg", TOKENS.hazard, TOKENS.alertBg, 4.5],
  ["code text: archivalMuted on codeBg", TOKENS.archivalMuted, TOKENS.codeBg, 4.5],
  ["status verified: verified on statusOkBg", TOKENS.verified, TOKENS.statusOkBg, 4.5],
  ["focus ring: hazard on obsidian (UI 3:1)", TOKENS.hazard, TOKENS.obsidian, 3],
  ["drawer boundary: edge on obsidian (UI 3:1)", TOKENS.obsidianEdge, TOKENS.obsidian, 3],
  ["internal divider: line on obsidian (decorative)", TOKENS.obsidianLine, TOKENS.obsidian, 1],
  ["REJECTED: off-white on hazard", TOKENS.archival, TOKENS.hazard, 4.5, false],
];

let pass = 0, fail = 0;
for (const [name, fg, bg, min, expectPass = true] of checks) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  const good = ok === expectPass;
  if (good) pass++; else fail++;
  const tag = expectPass ? (ok ? "PASS" : "FAIL") : (ok ? "FAIL (should fail)" : "PASS (correctly rejected)");
  console.log(`${tag.padEnd(22)} ${name.padEnd(44)} ${r.toFixed(2)}:1  min ${min}:1`);
}
console.log(`\n${pass} passed, ${fail} failed, ${checks.length} checks`);
process.exit(fail === 0 ? 0 : 1);
