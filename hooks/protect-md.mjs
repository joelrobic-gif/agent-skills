#!/usr/bin/env node
// Claude Code PreToolUse hook (super-dev-kit). Denies a tool call that would replace, move or delete an existing
// instruction file. Appending (>>, tee -a), Edit, and a Write that keeps every existing line are allowed.
// A guard against accidents, not a security boundary: it does not see writes made inside Python, Node or other programs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PROTECTED = ['claude.md', 'claude.local.md', 'agents.md', 'gemini.md', 'skill.md', 'readme.md'];
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash']);
const base = (p) => p.split(/[\\/]/).pop().toLowerCase();
const isProtected = (p) => PROTECTED.includes(base(p));
const nonEmpty = (p) => { try { const s = fs.statSync(p); return s.isFile() && s.size > 0; } catch { return false; } };
const isDir = (p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } };

// Split shell text into commands: { words, writes, heredocs }. Quotes, comments and heredoc bodies are respected.
function parse(text, ps) {
  const out = []; let cmd, word, quoted, redirect, pending = [];
  const fresh = () => { cmd = { words: [], writes: [], heredocs: [] }; };
  const endWord = () => {
    if (word !== null) {
      if (redirect === 'write') cmd.writes.push(word);
      else if (redirect === 'heredoc') pending.push({ cmd, end: word });
      else if (!redirect) cmd.words.push(word);
      redirect = null;
    }
    word = null; quoted = false;
  };
  const endCmd = () => { endWord(); redirect = null; if (cmd.words.length || cmd.writes.length) out.push(cmd); fresh(); };
  fresh(); word = null; quoted = false; redirect = null;
  const esc = ps ? '`' : '\\';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === esc) { i++; if (text[i] === '\r') i++; if (text[i] !== '\n') word = (word ?? '') + (text[i] ?? ''); continue; }
    if (c === "'" || c === '"') {
      word ??= ''; quoted = true;
      for (i++; i < text.length && text[i] !== c; i++) {
        if (c === '"' && text[i] === esc) i++;
        word += text[i] ?? '';
      }
      continue;
    }
    if (c === '#' && word === null) { while (i + 1 < text.length && text[i + 1] !== '\n') i++; continue; }
    if (c === '\n') {
      endCmd();
      for (const h of pending) {
        const body = [];
        while (i < text.length) {
          let e = text.indexOf('\n', i + 1); if (e < 0) e = text.length;
          const line = text.slice(i + 1, e); i = e;
          if (line.replace(/\r$/, '').replace(/^\t+/, '') === h.end) break;
          body.push(line);
        }
        h.cmd.heredocs.push(body.join('\n'));
      }
      if (pending.length) { pending = []; i--; if (text[i + 1] !== '\n') i++; }
      continue;
    }
    if (c === ' ' || c === '\t' || c === '\r') { endWord(); continue; }
    if (c === '<' && !ps) {
      endWord();
      if (text.startsWith('<<<', i)) { i += 2; redirect = 'skip'; }
      else if (text[i + 1] === '<') { i += text[i + 2] === '-' ? 2 : 1; redirect = 'heredoc'; }
      else redirect = 'skip';
      continue;
    }
    if (c === '>') {
      if (word !== null && !quoted && /^(\d|\*)$/.test(word)) word = null;
      endWord();
      if (text[i + 1] === '>') { i++; redirect = 'skip'; }
      else { if (text[i + 1] === '|') i++; if (text[i + 1] === '&') { i++; redirect = 'skip'; } else redirect = 'write'; }
      continue;
    }
    if (c === '&' && text[i + 1] === '>') { endWord(); continue; }
    if (c === '$' && text[i + 1] === '{') {
      const e = text.indexOf('}', i); if (e > 0) { word = (word ?? '') + text.slice(i, e + 1); i = e; continue; }
    }
    if (';&|(){}'.includes(c)) { endCmd(); continue; }
    word = (word ?? '') + c;
  }
  endCmd();
  return out;
}

function scan(text, cwd, { ps = false, depth = 0 } = {}) {
  const vars = { HOME: os.homedir() }; const hits = [];
  const expand = (w) => w.replace(/^~(?=[\\/]|$)/, os.homedir())
    .replace(/\$\{(\w+)\}|\$(\w+)/g, (m, a, b) => vars[a ?? b] ?? m);
  // Existing protected files a word refers to. A path that cannot be worked out counts as existing.
  const targets = (raw) => {
    const w = expand(raw), unknown = /[$`]/.test(w) || (cwd === null && !path.isAbsolute(w));
    if (/[*?]/.test(base(w))) {
      if (unknown) return [];
      const re = new RegExp('^' + base(w).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
      const dir = path.dirname(path.resolve(cwd ?? '/', w));
      let names = []; try { names = fs.readdirSync(dir); } catch { /* no such folder */ }
      return names.filter((n) => isProtected(n) && re.test(n.toLowerCase())).map((n) => path.join(dir, n)).filter(nonEmpty);
    }
    if (!isProtected(w)) return [];
    if (unknown) return [raw];
    const p = path.resolve(cwd ?? '/', w);
    return nonEmpty(p) ? [p] : [];
  };
  const hit = (what, words) => { for (const w of words) for (const t of targets(w)) hits.push(`${what} ${t}`); };

  for (const cmd of parse(text, ps)) {
    hit('replace', cmd.writes);
    let w = cmd.words;
    for (;;) {
      const m = !ps && w[0]?.match(/^(\w+)=(.*)$/s);
      if (m) { if (!/[$`]/.test(expand(m[2]))) vars[m[1]] = expand(m[2]); else delete vars[m[1]]; w = w.slice(1); }
      else if (['sudo', 'command', 'env', 'exec', 'nohup', 'time', 'then', 'do', 'else', 'if', '!', 'export'].includes(w[0])) w = w.slice(1);
      else if (w[0] === 'timeout') { w = w.slice(1); while (w[0]?.startsWith('-')) w = w.slice(1); w = w.slice(1); }
      else break;
    }
    if (!w.length) continue;
    const name = base(w[0]).replace(/\.exe$/, ''), args = w.slice(1);
    const flags = args.filter((a) => a.startsWith('-')), rest = args.filter((a) => !a.startsWith('-'));
    const has = (re) => flags.some((f) => re.test(f));

    if (['cd', 'pushd', 'set-location'].includes(name)) {
      const d = expand(rest[0] ?? '~');
      cwd = /[$`]/.test(d) || d === '-' || (cwd === null && !path.isAbsolute(d)) ? null : path.resolve(cwd ?? '/', d);
    } else if (name === 'tee') { if (!has(/^(-\w*a|--append)/)) hit('replace', rest); }
    else if (['cp', 'mv', 'install', 'ln', 'copy', 'move', 'copy-item', 'move-item'].includes(name)) {
      const moving = /^mo?ve?/.test(name);
      if (has(/^(-\w*n\w*|--no-clobber|--update=none)$/) && ['cp', 'mv'].includes(name) && !ps) continue;
      const at = args.findIndex((a) => /^(-t|--target-directory|-destination)$/i.test(a));
      const eq = args.find((a) => a.startsWith('--target-directory='));
      const dest = at >= 0 ? args[at + 1] : eq ? eq.split('=')[1] : rest.at(-1);
      if (dest === undefined || (rest.length < 2 && at < 0 && !eq)) continue;
      const src = rest.filter((a) => a !== dest), d = expand(dest);
      if (name !== 'ln' || has(/^(-\w*f|--force)/)) {
        hit('replace', [dest]);
        const folder = /[\\/]$/.test(d) || /[$`]/.test(d) ? !isProtected(d) : cwd !== null && isDir(path.resolve(cwd, d));
        if (folder) hit('replace', src.map((s) => `${dest.replace(/[\\/]$/, '')}/${s.split(/[\\/]/).pop()}`).filter((t) => !/[*?]/.test(t)));
      }
      if (moving) hit('move', src);
    } else if (['rm', 'unlink', 'shred', 'del', 'erase', 'remove-item'].includes(name)) hit('delete', rest);
    else if (name === 'truncate') hit('replace', rest);
    else if (name === 'dd') hit('replace', args.filter((a) => a.startsWith('of=')).map((a) => a.slice(3)));
    else if (['set-content', 'clear-content'].includes(name) || (name === 'out-file' && !has(/^-append$/i))) hit('replace', rest);

    // Look inside shell text that this command runs.
    if (depth < 3) {
      const inner = (t) => hits.push(...scan(t, cwd, { depth: depth + 1 }));
      const direct = /[\\/]/.test(w[0]) && /\.(sh|bash)$/.test(w[0]);
      if (SHELLS.has(name) || ['source', '.'].includes(w[0]) || direct) {
        const c = args.findIndex((a) => /^-\w*c$/.test(a));
        if (SHELLS.has(name) && c >= 0) { if (args[c + 1]) inner(args[c + 1]); }
        else {
          const file = direct ? w[0] : rest[0];
          if (file && cwd !== null) {
            const p = path.resolve(cwd, expand(file));
            try { if (fs.statSync(p).size < 1e6) inner(fs.readFileSync(p, 'utf8')); } catch { /* unreadable: nothing to check */ }
          }
          if (!file) cmd.heredocs.forEach(inner);
        }
      }
    }
  }
  return hits;
}

export function check({ tool_name: tool, tool_input: input = {}, cwd = process.cwd() }) {
  if (tool === 'Write') {
    const p = path.resolve(cwd, input.file_path ?? '');
    if (!isProtected(p) || !nonEmpty(p)) return [];
    const kept = new Set(String(input.content ?? '').split('\n').map((l) => l.trim()));
    const lost = fs.readFileSync(p, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !kept.has(l));
    return lost.length ? [`replace ${p} and lose ${lost.length} existing line(s)`] : [];
  }
  if (tool === 'Bash' || tool === 'PowerShell') return [...new Set(scan(String(input.command ?? ''), cwd, { ps: tool === 'PowerShell' }))];
  return [];
}

if (!process.env.PROTECT_MD_TEST) {
  try {
    const hits = check(JSON.parse(fs.readFileSync(0, 'utf8')));
    if (hits.length) {
      process.stdout.write(JSON.stringify({ hookSpecificOutput: {
        hookEventName: 'PreToolUse', permissionDecision: 'deny',
        permissionDecisionReason: `Blocked by protect-md: this would ${hits.join('; ')}. Append (>>) or use the Edit tool instead. `
          + 'If a path uses a variable, write it out in full. Do not work around this block: if the user wants the file replaced, '
          + 'tell them what would be lost and let them do it or make the change with Edit.',
      } }));
    }
  } catch (e) { process.stderr.write(`protect-md could not check this call: ${e.message}\n`); }
}
