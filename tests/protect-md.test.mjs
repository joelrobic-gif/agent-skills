// Run: node --test tests/protect-md.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
process.env.PROTECT_MD_TEST = '1';
const { check } = await import('../hooks/protect-md.mjs');
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'protect-md-'));
for (const d of ['new', 'sub', 'sp ace']) fs.mkdirSync(path.join(cwd, d));
for (const f of ['CLAUDE.md', 'AGENTS.md', 'sub/README.md', 'sp ace/CLAUDE.md']) fs.writeFileSync(path.join(cwd, f), 'rule one\nrule two\n');
fs.writeFileSync(path.join(cwd, 'notes.md'), 'x\n');
fs.writeFileSync(path.join(cwd, 'gemini.sh'), "set -e\ncat << 'EOF' > AGENTS.md\n# New\nEOF\ncp AGENTS.md CLAUDE.md\n");
fs.writeFileSync(path.join(cwd, 'safe.sh'), "cat << 'EOF' >> AGENTS.md\nuse > CLAUDE.md never\nEOF\n");
test.after(() => fs.rmSync(cwd, { recursive: true }));
const run = (command, tool_name = 'Bash') => check({ tool_name, tool_input: { command }, cwd });
const write = (file_path, content) => check({ tool_name: 'Write', tool_input: { file_path, content }, cwd });

const blocked = [
  'echo hi > CLAUDE.md', 'echo hi >CLAUDE.md', 'echo hi >| CLAUDE.md', 'echo hi &> AGENTS.md', 'echo hi 1> claude.md'.replace('claude', 'CLAUDE'),
  "cat << 'EOF' > AGENTS.md\n# x\nEOF", 'cat <<EOF > notes.txt\nhi\nEOF\ncp AGENTS.md CLAUDE.md',
  'cp AGENTS.md CLAUDE.md', 'cp -f AGENTS.md ./CLAUDE.md', 'mv notes.md CLAUDE.md', 'mv CLAUDE.md old.md', 'cp CLAUDE.md sub/README.md',
  'rm CLAUDE.md', 'rm -f *.md', 'echo x | tee CLAUDE.md', 'truncate -s 0 AGENTS.md', 'dd if=/dev/null of=CLAUDE.md', 'ln -sf AGENTS.md CLAUDE.md',
  'cd sub && echo x > README.md', 'D=sub; echo x > $D/README.md', 'echo x > "$SOMEWHERE/CLAUDE.md"', 'echo x > "sp ace/CLAUDE.md"', 'cp x/README.md sub/',
  'bash gemini.sh', './gemini.sh', 'source gemini.sh', 'timeout 60 bash gemini.sh', "bash -c 'echo x > CLAUDE.md'", 'bash <<EOF\necho x > CLAUDE.md\nEOF',
  'true; sudo cp a CLAUDE.md', 'if true; then echo x > CLAUDE.md; fi', '(echo x > CLAUDE.md)',
];
const allowed = [
  'echo hi >> CLAUDE.md', "cat << 'EOF' >> AGENTS.md\n# x\nEOF", 'echo x | tee -a CLAUDE.md', 'cat CLAUDE.md > copy.txt', 'cp CLAUDE.md backup.md',
  'cp -n AGENTS.md CLAUDE.md', 'echo x > new/CLAUDE.md', 'cp CLAUDE.md new/', 'echo x > notes.md', 'grep -n rule CLAUDE.md 2>&1', 'grep x CLAUDE.md 2>/dev/null',
  "git commit -m 'never use > CLAUDE.md'", 'echo "cp AGENTS.md CLAUDE.md"', '# rm CLAUDE.md', "cat > s.sh <<'EOF'\necho x > CLAUDE.md\nEOF",
  'sed -i s/one/two/ CLAUDE.md', 'bash safe.sh', 'cat < CLAUDE.md', 'wc -l <<< CLAUDE.md', 'git diff CLAUDE.md | head', 'cd new && echo x > CLAUDE.md', 'bash missing.sh',
];
for (const c of blocked) test(`blocks: ${c.replace(/\n/g, ' | ')}`, () => assert.notEqual(run(c).length, 0));
for (const c of allowed) test(`allows: ${c.replace(/\n/g, ' | ')}`, () => assert.deepEqual(run(c), []));
for (const c of ['"x" > CLAUDE.md', 'Set-Content -Path .\\CLAUDE.md -Value x'.replace('.\\', './'), '"x" | Out-File AGENTS.md', 'Copy-Item AGENTS.md -Destination CLAUDE.md', 'Remove-Item CLAUDE.md'])
  test(`blocks PowerShell: ${c}`, () => assert.notEqual(run(c, 'PowerShell').length, 0));
for (const c of ['"x" >> CLAUDE.md', '"x" | Out-File -Append AGENTS.md', 'Add-Content CLAUDE.md x', 'Get-Content CLAUDE.md'])
  test(`allows PowerShell: ${c}`, () => assert.deepEqual(run(c, 'PowerShell'), []));
test('Write: blocks lost lines, allows kept lines and new files', () => {
  assert.match(write('CLAUDE.md', 'rule one\n')[0], /lose 1 existing/);
  assert.deepEqual(write('CLAUDE.md', 'rule one\nrule two\nrule three\n'), []);
  assert.deepEqual(write('new/CLAUDE.md', 'x'), []);
  assert.deepEqual(write('notes.md', 'y'), []);
});
