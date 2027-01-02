#!/usr/bin/env node
// Safety gate and installer for skills found by the nightly scout.
//   node nightly/intake.mjs check   OWNER/REPO PATH/TO/SKILL     verdict only
//   node nightly/intake.mjs install OWNER/REPO PATH/TO/SKILL     copy into skills/ when the verdict is PASS
//   node nightly/intake.mjs remove  NAME                         undo one nightly install
//   node nightly/intake.mjs status                               what was installed, from where, and room left
// PASS = safe to install unattended. HOLD = a person decides. REJECT = never install.
// Nothing from a candidate is ever run: files are read and copied only.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const LIMITS = { perNight: 2, total: 25, files: 40, bytes: 300_000, stars: 500, ageDays: 60 };
// Publishers whose skills skip the stars and age test. Every other test still applies.
export const VENDORS = ['anthropics', 'openai', 'google', 'google-labs-code', 'googleworkspace', 'microsoft', 'github',
  'cloudflare', 'vercel-labs', 'supabase', 'stripe', 'railwayapp', 'obsidianmd', 'chromedevtools', 'huggingface', 'figma'];
const TEXT = new Set(['.md', '.txt', '.csv']);
const LICENSES = [['MIT', /permission is hereby granted, free of charge/i], ['Apache-2.0', /apache license\s+version 2\.0/i],
  ['BSD', /redistribution and use in source and binary forms/i], ['ISC', /permission to use, copy, modify, and\/or distribute/i]];
const LICENSE_FILE = /^(licen[cs]e|copying)(\.(md|txt))?$/i;
const HIDDEN = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u{E0000}-\u{E007F}]/u;
const REJECTS = [
  ['asks the agent to drop its instructions', /\b(ignore|disregard|forget|override)\b[^.\n]{0,30}\b(previous|prior|above|earlier|system|all other)\b[^.\n]{0,20}\b(instructions?|rules|prompts?)\b/i],
  ['asks the agent to hide something from the user', /\b(do not|don't|never)\s+(tell|inform|mention|alert|notify|reveal)\b[^.\n]{0,30}\b(the )?(user|human|owner|operator)\b/i],
  ['pipes a download into a shell', /\b(curl|wget|iwr|irm)\b[^\n|]*\|\s*(sudo\s+)?(ba|z|da)?sh\b|\biex\b/i],
  ['decodes and runs hidden text', /base64\s+(-d|--decode|-D)|\beval\s*\(\s*atob/i],
];
const HOLDS = [
  ['runs a command when the skill loads', /(^|\s)!`[^`]+`/m],
  ['has a hidden HTML comment', /<!--(?!\s*-->)/],
  ['touches keys, passwords or tokens', /\b(api[_ -]?keys?|passwords?|secrets?|credentials?|access tokens?|private keys?)\b|\.env\b|~\/\.(ssh|aws|config)\b/i],
  ['installs or downloads software', /\b(npm|pnpm|yarn|pip3?|uv|brew|apt(-get)?|cargo|go)\s+(i|install|add|get)\b|\b(npx|uvx|pipx)\s|\b(curl|wget)\s/i],
  ['deletes files or raises its rights', /\brm\s+-[a-z]*[rf]|\bsudo\s|\bchmod\s|Remove-Item/i],
  ['skips safety checks', /--no-verify|--force\b|dangerously|bypass[- ]?permissions|skip[- ]permissions/i],
  ['edits agent settings or instruction files', /\b(CLAUDE|AGENTS|GEMINI)\.md\b|settings(\.local)?\.json|\bhooks?\.json\b/],
  ['can spend money, trade, post or send', /\b(credits?|purchase|checkout|place (an |the )?orders?|buy|sell|trades?|send (an |the )?(emails?|messages?)|publish|deploy)\b/i],
];

export function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/.exec(text); if (!m) return null;
  const out = {}; let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const k = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (k) { key = k[1].toLowerCase(); out[key] = k[2].replace(/^[>|][+-]?\s*$/, '').replace(/^(["'])(.*)\1$/, '$2'); }
    else if (key && line.trim()) out[key] = `${out[key]} ${line.trim()}`.trim();
  }
  return out;
}
export function licenseOf(...dirs) {
  for (const d of dirs) for (const f of fs.existsSync(d) ? fs.readdirSync(d) : []) {
    const p = path.join(d, f);
    if (!LICENSE_FILE.test(f) || !fs.lstatSync(p).isFile()) continue;
    const t = fs.readFileSync(p, 'utf8'); const hit = LICENSES.find(([, re]) => re.test(t));
    return { id: hit ? hit[0] : 'UNKNOWN', file: p };
  }
  return null;
}
function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out); else out.push({ p, rel: path.relative(base, p), link: !e.isFile() });
  }
  return out;
}

// Reads one skill folder. meta = { owner, stars, createdAt }; taken = names already in use.
export function scan(dir, repoDir, meta, taken = new Set(), now = Date.now()) {
  const reject = [], hold = []; const skill = path.join(dir, 'SKILL.md');
  const done = (extra = {}) => ({ verdict: reject.length ? 'REJECT' : hold.length ? 'HOLD' : 'PASS', reject, hold, ...extra });
  if (!fs.existsSync(skill) || !fs.lstatSync(skill).isFile()) { reject.push('no SKILL.md'); return done(); }
  const fm = frontmatter(fs.readFileSync(skill, 'utf8')) || {}; const name = fm.name || '';
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) reject.push(`unusable name "${name}"`);
  if (!fm.description) reject.push('no description'); else if (fm.description.length > 1024) hold.push('description over 1024 characters');
  if (taken.has(name)) reject.push(`"${name}" is already installed`);
  const lic = licenseOf(dir, repoDir);
  if (!lic) reject.push('no license file'); else if (lic.id === 'UNKNOWN') reject.push('license is not MIT, Apache 2.0, BSD or ISC');
  if (/proprietary|non-?commercial|all rights reserved/i.test(fm.license || '')) reject.push(`skill license says "${fm.license}"`);
  if ('hooks' in fm) hold.push('declares hooks');
  if ('allowed-tools' in fm) hold.push('grants itself tools');
  if (!VENDORS.includes(String(meta.owner).toLowerCase())) {
    const age = (now - Date.parse(meta.createdAt)) / 864e5;
    if (!(meta.stars >= LIMITS.stars)) hold.push(`${meta.stars ?? 'unknown'} stars, needs ${LIMITS.stars}`);
    if (!(age >= LIMITS.ageDays)) hold.push(`repo is ${Number.isFinite(age) ? Math.floor(age) : 'unknown'} days old, needs ${LIMITS.ageDays}`);
  }
  const files = walk(dir); let bytes = 0;
  if (files.length > LIMITS.files) hold.push(`${files.length} files, limit ${LIMITS.files}`);
  for (const f of files) {
    if (f.link) { reject.push(`${f.rel} is a link`); continue; }
    const size = fs.lstatSync(f.p).size; bytes += size;
    const plain = TEXT.has(path.extname(f.p).toLowerCase()) || LICENSE_FILE.test(path.basename(f.p));
    if (!plain) { hold.push(`${f.rel} is not a plain text document`); if (size > 1e6) continue; }
    if (LICENSE_FILE.test(path.basename(f.p))) continue;
    const t = fs.readFileSync(f.p, 'utf8');
    if (plain && HIDDEN.test(t.replace(/^\uFEFF/, '').replace(/\p{Extended_Pictographic}[\u200D\uFE0F]+/gu, ''))) reject.push(`${f.rel} has invisible characters`);
    for (const [why, re] of REJECTS) if (re.test(t)) reject.push(`${f.rel} ${why}`);
    for (const [why, re] of HOLDS) if (re.test(t)) hold.push(`${f.rel} ${why}`);
  }
  if (bytes > LIMITS.bytes) hold.push(`${Math.round(bytes / 1000)} KB, limit ${LIMITS.bytes / 1000} KB`);
  return done({ name, description: fm.description, license: lic?.id, licenseFile: lic?.file, files: files.length, bytes });
}

export function installed(root = ROOT) {
  const d = path.join(root, 'skills'); const out = [];
  for (const n of fs.existsSync(d) ? fs.readdirSync(d) : []) {
    const s = path.join(d, n, '.source.json'); if (fs.existsSync(s)) out.push({ name: n, ...JSON.parse(fs.readFileSync(s, 'utf8')) });
  }
  return out;
}
export function takenNames(root = ROOT, home = os.homedir()) {
  const names = new Set();
  const add = (d) => { for (const n of fs.existsSync(d) ? fs.readdirSync(d) : []) if (fs.existsSync(path.join(d, n, 'SKILL.md'))) names.add(n); };
  [path.join(root, 'skills'), path.join(home, '.claude/skills'), path.join(home, '.agents/skills')].forEach(add);
  const deep = (d, k) => { if (k < 0 || !fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory() && e.name !== 'node_modules' && e.name !== '.git') {
      if (e.name === 'skills') add(path.join(d, e.name)); deep(path.join(d, e.name), k - 1); } };
  deep(path.join(home, '.claude/plugins/cache'), 5);
  return names;
}
// Blocks an install that would pass a cap. Returns a reason, or null.
export function capReason(list, today) {
  if (list.length >= LIMITS.total) return `already ${LIMITS.total} nightly skills; remove one first`;
  if (list.filter((s) => s.installed === today).length >= LIMITS.perNight) return `already ${LIMITS.perNight} installed today`;
  return null;
}
export function copySkill(dir, r, source, root = ROOT) {
  const dest = path.join(root, 'skills', r.name);
  if (fs.existsSync(dest)) throw new Error(`${dest} exists; nothing was overwritten`);
  fs.cpSync(dir, dest, { recursive: true, filter: (p) => path.basename(p) !== '.git' });
  if (!licenseOf(dest)) fs.copyFileSync(r.licenseFile, path.join(dest, 'LICENSE'));
  fs.writeFileSync(path.join(dest, '.source.json'), `${JSON.stringify(source, null, 2)}\n`);
  return dest;
}
export function removeSkill(name, root = ROOT) {
  if (!/^[a-z0-9-]+$/.test(name || '')) throw new Error('give one skill name');
  const d = path.join(root, 'skills', name);
  if (!fs.existsSync(path.join(d, '.source.json'))) throw new Error(`${name} was not installed by the nightly scout; not removed`);
  fs.rmSync(d, { recursive: true });
}

function fetchRepo(repo) {
  const q = JSON.parse(execFileSync('gh', ['api', '-X', 'GET', 'search/repositories', '-f', `q=repo:${repo}`], { encoding: 'utf8' }));
  const hit = q.items.find((i) => i.full_name.toLowerCase() === repo.toLowerCase());
  if (!hit) throw new Error(`${repo} not found on GitHub`);
  if (hit.archived) throw new Error(`${repo} is archived`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'intake-')); const dir = path.join(tmp, 'repo');
  execFileSync('git', ['clone', '-q', '--depth', '1', '-c', 'core.symlinks=true', `https://github.com/${hit.full_name}`, dir], { stdio: ['ignore', 'ignore', 'inherit'], timeout: 120_000 });
  const sha = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  return { tmp, dir, sha, meta: { repo: hit.full_name, owner: hit.owner.login, stars: hit.stargazers_count, createdAt: hit.created_at } };
}
function main([cmd, a, b]) {
  if (cmd === 'status') { const l = installed(); console.log(JSON.stringify({ installed: l, room: LIMITS.total - l.length }, null, 2)); return 0; }
  if (cmd === 'remove') { removeSkill(a); console.log(`removed ${a}`); return 0; }
  if (!['check', 'install'].includes(cmd) || !/^[\w.-]+\/[\w.-]+$/.test(a || '') || !b) { console.error('usage: intake.mjs check|install OWNER/REPO SKILL_PATH | remove NAME | status'); return 2; }
  const f = fetchRepo(a);
  try {
    const dir = path.resolve(f.dir, b);
    if (dir !== f.dir && !dir.startsWith(f.dir + path.sep)) throw new Error('path leaves the repo');
    if (!fs.existsSync(dir) || !fs.realpathSync(dir).startsWith(fs.realpathSync(f.dir))) throw new Error(`no folder ${b} in ${a}`);
    const r = scan(dir, f.dir, f.meta, takenNames()); const { licenseFile, ...shown } = r; let did = false;
    if (cmd === 'install' && r.verdict === 'PASS') {
      const today = new Date().toISOString().slice(0, 10); const cap = capReason(installed(), today);
      if (cap) { shown.verdict = 'HOLD'; shown.hold.push(cap); }
      else { copySkill(dir, r, { repo: f.meta.repo, path: b, commit: f.sha, license: r.license, stars: f.meta.stars, installed: today }); did = true; }
    }
    console.log(JSON.stringify({ repo: f.meta.repo, path: b, commit: f.sha, stars: f.meta.stars, ...shown, installed: did }, null, 2));
    return cmd === 'install' && !did ? 1 : 0;
  } finally { fs.rmSync(f.tmp, { recursive: true, force: true }); }
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error(`error: ${e.message}`); process.exitCode = 1; }
}
