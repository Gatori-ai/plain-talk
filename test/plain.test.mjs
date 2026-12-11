import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

// Every test works inside a scratch home. The real home folder is never read or written.
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'plain-talk-test-'));
process.env.PLAIN_TALK_HOME = scratch;
delete process.env.CLAUDE_CONFIG_DIR;
delete process.env.CODEX_HOME;

const forms = await import('../src/forms.mjs');
const inst = await import('../src/install.mjs');
const { checkWording } = await import('../src/wording.mjs');
const { REPO, FORMS, NAME, SHORT_LIMIT, DIALS_START, DIALS_END, BLOCK_START, BLOCK_END } = forms;

// Built from two pieces so this file passes its own search.
const HOME_PATH = ['', 'Users', ''].join('/');
const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);
const read = (file) => fs.readFileSync(file, 'utf8');
const fresh = (name) => { const d = path.join(scratch, name); fs.mkdirSync(d, { recursive: true }); return d; };
const cli = (args, cwd = REPO) => spawnSync(process.execPath, [path.join(REPO, 'bin', 'plain.mjs'), ...args], {
  cwd, encoding: 'utf8', env: { ...process.env, PLAIN_TALK_HOME: scratch, HOME: scratch, USERPROFILE: scratch },
});
const inside = (file) => assert.ok(path.resolve(file).startsWith(scratch), `${file} is outside the scratch home`);

test('the source has its four parts and the short one fits a chat app', () => {
  const parts = forms.readSource();
  for (const k of ['full', 'dials-intro', 'dials', 'short']) assert.ok(parts[k].length > 0, k);
  assert.ok(parts.short.length <= SHORT_LIMIT, `short is ${parts.short.length} characters`);
  assert.equal(parts.dials.split('\n').length, 7);
  assert.ok(parts.dials.split('\n').every((l) => /^- [A-Z][a-z ]+: /.test(l)));
});

test('the built forms are in step with the source', () => {
  assert.deepEqual(forms.outOfStep(), [], 'run: node bin/plain.mjs build');
});

test('each form carries the whole style in the shape its tool loads', () => {
  const out = forms.render();
  assert.match(out.claude, /^---\nname: Plain Talk\ndescription: .+\nkeep-coding-instructions: true\n---\n/);
  assert.match(out.cursor, /^---\ndescription: .+\nalwaysApply: true\n---\n/);
  assert.ok(out.agents.startsWith(BLOCK_START) && out.agents.trimEnd().endsWith(BLOCK_END));
  assert.ok(!/^## (?!How to answer)/m.test(out.agents), 'the block keeps one top heading so it nests inside any AGENTS.md');
  for (const key of ['claude', 'agents', 'cursor']) {
    for (const heading of ['Answer first', 'Their words for things', 'Sentences and words', 'What to leave out', 'Depth earns its place', 'When the stakes are high', 'Honest reporting', 'Dials']) {
      assert.ok(out[key].includes(`# ${heading}`), `${key} is missing "${heading}"`);
    }
    assert.ok(out[key].includes(DIALS_START) && out[key].includes(DIALS_END), key);
    assert.equal(forms.readDials(out[key]), forms.readSource().dials);
  }
  assert.ok(out.prompt.includes(forms.readSource().short));
  assert.ok(out.prompt.split('\n---\n')[1].trim().length <= SHORT_LIMIT);
});

test('build writes the four forms into a copy of the folder', () => {
  const copy = fresh('copy');
  fs.mkdirSync(path.join(copy, 'source'));
  fs.copyFileSync(forms.SOURCE, path.join(copy, 'source', 'plain-talk.md'));
  assert.equal(forms.build(copy).length, 4);
  assert.deepEqual(forms.build(copy), []);
  for (const rel of Object.values(FORMS)) assert.equal(read(path.join(copy, rel)), read(path.join(REPO, rel)), rel);
  fs.appendFileSync(path.join(copy, 'source', 'plain-talk.md'), '- One more line.\n');
  assert.deepEqual(forms.outOfStep(copy), [FORMS.prompt]);
});

test('the style names no person, company or folder', () => {
  for (const rel of Object.values(FORMS)) {
    const text = rel === FORMS.prompt ? read(path.join(REPO, rel)).split('\n---\n')[1] : read(path.join(REPO, rel));
    for (const word of ['Nathaniel', 'Gatori', 'Maya', HOME_PATH, 'CLAUDE.md', 'CONTEXT.md']) assert.ok(!text.includes(word), `${rel} names ${word}`);
  }
});

test('install puts the Claude Code style in the scratch home, and a second run changes nothing', () => {
  const first = inst.installClaude();
  inside(first.file);
  assert.equal(first.action, 'created');
  assert.equal(first.file, path.join(scratch, '.claude', 'output-styles', 'plain-talk.md'));
  assert.equal(read(first.file), forms.render().claude);
  assert.equal(inst.installClaude().action, 'unchanged');
});

test('an update keeps the dials the reader changed', () => {
  const file = inst.claudeStyleFile();
  const mine = '- Length: short.\n- Warmth: a little warmer.\n- More detail on: money and pricing.';
  const old = forms.withDials(read(file), mine).replace('## Answer first', '## An older heading');
  fs.writeFileSync(file, old);
  const r = inst.installClaude();
  assert.equal(r.action, 'updated');
  assert.equal(r.dialsKept, true);
  assert.equal(forms.readDials(read(file)), mine);
  assert.ok(read(file).includes('## Answer first') && !read(file).includes('An older heading'));
  assert.deepEqual(inst.installClaude(), { file, action: 'unchanged', dialsKept: true });
  assert.equal(inst.status().claudeCode.everywhere.dialsChanged, true);
  assert.equal(inst.status().claudeCode.everywhere.upToDate, true);
});

test('a file with the same name that is something else is left alone', () => {
  const project = fresh('other-style');
  const file = inst.claudeStyleFile(project);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, 'my own style\n');
  assert.equal(inst.installClaude(project).action, 'refused');
  assert.equal(read(file), 'my own style\n');
  assert.equal(inst.uninstallClaude(project).action, 'refused');
  const forced = inst.installClaude(project, { force: true });
  assert.equal(forced.action, 'replaced');
  assert.equal(read(forced.backup), 'my own style\n');
  assert.equal(read(file), forms.render().claude);
});

test('turning it on keeps every other setting', () => {
  const file = inst.claudeSettingsFile();
  inside(file);
  fs.writeFileSync(file, JSON.stringify({ theme: 'dark', outputStyle: 'Explanatory', permissions: { allow: ['Read'] } }));
  const on = inst.turnOn();
  assert.equal(on.action, 'on');
  assert.equal(on.was, 'Explanatory');
  assert.deepEqual(JSON.parse(read(file)), { theme: 'dark', outputStyle: NAME, permissions: { allow: ['Read'] } });
  assert.equal(inst.turnOn().action, 'unchanged');
  assert.equal(inst.turnOff().action, 'off');
  assert.deepEqual(JSON.parse(read(file)), { theme: 'dark', permissions: { allow: ['Read'] } });
  assert.equal(inst.turnOff().action, 'absent');
});

test('a settings file that is not JSON is left alone', () => {
  const project = fresh('odd-settings');
  const file = inst.claudeSettingsFile(project);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, '{ // a comment\n "theme": "dark" }');
  assert.equal(inst.turnOn(project).action, 'unreadable');
  assert.equal(read(file), '{ // a comment\n "theme": "dark" }');
  assert.equal(path.basename(file), 'settings.local.json');
  fs.writeFileSync(path.join(path.dirname(file), 'settings.json'), JSON.stringify({ outputStyle: 'Learning' }));
  assert.equal(inst.status(project).claudeCode.inFolder.chosenStyle, 'Learning');
});

test('uninstall removes the style', () => {
  const r = inst.uninstallClaude();
  assert.equal(r.action, 'removed');
  assert.equal(r.dialsLost, true);
  assert.ok(!fs.existsSync(r.file));
  assert.equal(inst.uninstallClaude().action, 'absent');
});

test('the AGENTS.md block is added once, updated in place and removed cleanly', () => {
  const folder = fresh('project');
  const file = path.join(folder, 'AGENTS.md');
  const theirs = '# My project\n\nAlways run the tests.\n';
  fs.writeFileSync(file, theirs);

  assert.equal(inst.installAgents(folder).action, 'added');
  assert.ok(read(file).startsWith(theirs));
  assert.equal(inst.installAgents(folder).action, 'unchanged');
  assert.equal(read(file).split(BLOCK_START).length, 2, 'one block only');

  const mine = '- Length: longer.\n- Words to use or avoid: say "students".';
  fs.writeFileSync(file, `${forms.withDials(read(file), mine).replace('### Answer first', '### Old')}\n## After the block\n\nTheir later notes.\n`);
  const r = inst.installAgents(folder);
  assert.equal(r.action, 'updated');
  assert.equal(r.dialsKept, true);
  const now = read(file);
  assert.equal(now.split(BLOCK_START).length, 2);
  assert.ok(now.includes('### Answer first') && !now.includes('### Old'));
  assert.equal(forms.readDials(now), mine);
  assert.ok(now.startsWith(theirs) && now.includes('## After the block\n\nTheir later notes.'));
  assert.equal(inst.status(folder).agentsFile.inFolder.installed, true);

  assert.equal(inst.uninstallAgents(folder).action, 'removed');
  assert.equal(read(file), `${theirs}\n## After the block\n\nTheir later notes.\n`);
  assert.equal(inst.uninstallAgents(folder).action, 'absent');
});

test('an AGENTS.md that held only the block is removed with it', () => {
  const codex = path.join(scratch, '.codex');
  const made = inst.installAgents('~/.codex');
  assert.equal(made.action, 'created');
  assert.equal(made.file, path.join(codex, 'AGENTS.md'));
  assert.equal(inst.status().codex.everywhere.installed, true);
  assert.equal(inst.uninstallAgents('~/.codex').fileRemoved, true);
  assert.ok(!fs.existsSync(made.file));
});

test('the Cursor rule installs into a project and comes out again', () => {
  const folder = fresh('cursor-project');
  const r = inst.installCursor(folder);
  assert.equal(r.file, path.join(folder, '.cursor', 'rules', 'plain-talk.mdc'));
  assert.equal(read(r.file), forms.render().cursor);
  assert.equal(inst.status(folder).cursor.inFolder.installed, true);
  assert.equal(inst.uninstallCursor(folder).action, 'removed');
});

test('the command line installs, reports and uninstalls inside the scratch home', () => {
  const on = cli(['install', '--on']);
  assert.equal(on.status, 0, on.stderr);
  assert.match(on.stdout, /Installed the Plain Talk style for Claude Code/);
  assert.match(on.stdout, /Turned on in /);
  assert.ok(on.stdout.includes(scratch));
  assert.ok(fs.existsSync(path.join(scratch, '.claude', 'output-styles', 'plain-talk.md')));

  const again = cli(['install']);
  assert.match(again.stdout, /Already up to date/);
  assert.match(again.stdout, /\/config/);

  const status = JSON.parse(cli(['status']).stdout);
  assert.equal(status.claudeCode.everywhere.installed, true);
  assert.equal(status.claudeCode.everywhere.on, true);
  assert.deepEqual(status.formsOutOfStep, []);
  // This folder's own AGENTS.md mentions the markers in passing. That is no installed block.
  assert.deepEqual(status.agentsFile.inFolder, { file: path.join(REPO, 'AGENTS.md'), installed: false });
  assert.equal(JSON.parse(cli(['status', '--folder', scratch]).stdout).folder, scratch);

  const off = cli(['uninstall']);
  assert.match(off.stdout, /Removed the Plain Talk style/);
  assert.match(off.stdout, /Turned off/);
  assert.equal(JSON.parse(cli(['status']).stdout).claudeCode.everywhere.installed, false);
});

test('the command line refuses politely and explains itself', () => {
  const project = fresh('cli-refuse');
  const file = path.join(project, '.claude', 'output-styles', 'plain-talk.md');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, 'theirs\n');
  const r = cli(['install', '--project', project]);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Stopped\..*already exists/s);
  assert.equal(read(file), 'theirs\n');
  assert.equal(cli(['install', '--project', project, '--force']).status, 0);
  assert.equal(read(`${file}.bak`), 'theirs\n');

  assert.equal(cli(['install', '--agents']).status, 1);
  assert.match(cli(['install', '--agents']).stderr, /Name the folder/);
  assert.equal(cli(['nonsense']).status, 1);
  assert.match(cli([]).stdout, /node bin\/plain\.mjs install/);
  assert.match(cli(['build']).stdout, /already matches/);
});

test('six examples, each with both answers, and the Plain Talk one passes the wording check', () => {
  const dir = path.join(REPO, 'examples');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
  assert.equal(files.length, 6);
  for (const f of files) {
    const text = read(path.join(dir, f));
    assert.match(text, /Maya Okafor is a made-up breathwork coach/, f);
    const sections = Object.fromEntries(text.split(/^## /m).slice(1).map((s) => [s.split('\n')[0], s.slice(s.indexOf('\n')).trim()]));
    assert.deepEqual(Object.keys(sections), ['Maya asks', 'Padded', 'Plain Talk', 'What changed'], f);
    assert.deepEqual(checkWording(sections['Plain Talk']), [], `${f}, Plain Talk`);
    assert.deepEqual(checkWording(sections['What changed']), [], `${f}, What changed`);
    assert.ok(checkWording(sections.Padded).length > 0, `${f}: the padded answer should trip the check`);
  }
});

test('the wording check finds the usual tells', () => {
  assert.deepEqual(checkWording('The page fails because the form points at a deleted list.'), []);
  const fixes = checkWording(`Great question! Let's delve in ${EM} at its core this is a robust plan.`);
  for (const id of ['em dash', '!', '"delve"', '"robust"', '"at its core"']) assert.ok(fixes.some((x) => x.startsWith(id)), id);
  assert.deepEqual(checkWording('Run `rm -rf --force!` now.'), []);
  const file = path.join(fresh('check'), 'draft.md');
  fs.writeFileSync(file, 'A seamless plan.\n');
  assert.equal(cli(['check', file]).status, 1);
});

test('the docs a reader sees carry no dashes and pass the wording check', () => {
  const dash = new RegExp(`[${EM}${EN}]`);
  const all = ['README.md', 'AGENTS.md', 'TUNE.md', 'WHY.md', 'PROMPT.md', 'source/plain-talk.md', ...Object.values(FORMS), ...fs.readdirSync(path.join(REPO, 'examples')).map((f) => `examples/${f}`)];
  for (const rel of all) assert.ok(!dash.test(read(path.join(REPO, rel))), `${rel} has an em dash or en dash`);
  for (const rel of ['TUNE.md', 'WHY.md', 'AGENTS.md']) assert.deepEqual(checkWording(read(path.join(REPO, rel))), [], rel);
});

test('nothing private is in the folder', () => {
  const skip = new Set(['.git', 'node_modules']);
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (skip.has(e.name) ? [] : e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
  for (const file of walk(REPO)) {
    if (/\.(png|jpg)$/.test(file)) continue;
    const text = read(file);
    for (const bad of [HOME_PATH, ['netlify', 'app'].join('.'), ['@gmail', 'com'].join('.')]) assert.ok(!text.includes(bad), `${path.relative(REPO, file)} contains ${bad}`);
  }
});
