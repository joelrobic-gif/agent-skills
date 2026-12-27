// Adds protect-md to ~/.claude/settings.json once and keeps every other setting. Leaves an unreadable file untouched.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const file = path.join(os.homedir(), '.claude', 'settings.json');
let s = {};
if (fs.existsSync(file)) {
  try { s = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { console.log(`  WARN ${file} is not valid JSON; hook not registered`); process.exit(0); }
}
s.hooks ??= {}; s.hooks.PreToolUse ??= [];
if (JSON.stringify(s.hooks.PreToolUse).includes('protect-md.mjs')) console.log('  keep protect-md hook');
else {
  s.hooks.PreToolUse.push({ matcher: 'Write|Bash|PowerShell', hooks: [{ type: 'command', command: 'node "$HOME/.claude/hooks/protect-md.mjs"', timeout: 10 }] });
  const real = fs.existsSync(file) ? fs.realpathSync(file) : file;
  fs.writeFileSync(`${real}.tmp`, JSON.stringify(s, null, 2) + '\n'); fs.renameSync(`${real}.tmp`, real);
  console.log('  ok   protect-md hook registered');
}
