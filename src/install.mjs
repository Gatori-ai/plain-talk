// Plain Talk: putting a form where an assistant loads it, and taking it out again.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { NAME, BLOCK_START, BLOCK_END, readSource, render, readDials, withDials, markerAt } from './forms.mjs';

// PLAIN_TALK_HOME stands in for the home folder. The tests set it, so they never touch a real one.
export function home() {
  return process.env.PLAIN_TALK_HOME || os.homedir();
}

export function expand(folder) {
  if (folder === '~') return home();
  if (folder.startsWith('~/') || folder.startsWith('~\\')) return path.join(home(), folder.slice(2));
  return path.resolve(folder);
}

export function claudeFolder(project) {
  if (project) return path.join(expand(project), '.claude');
  if (process.env.PLAIN_TALK_HOME) return path.join(home(), '.claude');
  return process.env.CLAUDE_CONFIG_DIR || path.join(home(), '.claude');
}

export const claudeStyleFile = (project) => path.join(claudeFolder(project), 'output-styles', 'plain-talk.md');
export const claudeSettingsFile = (project) => path.join(claudeFolder(project), project ? 'settings.local.json' : 'settings.json');
export const cursorRuleFile = (folder) => path.join(expand(folder), '.cursor', 'rules', 'plain-talk.mdc');
export const agentsFile = (folder) => path.join(expand(folder), 'AGENTS.md');
export const codexFolder = () => (process.env.PLAIN_TALK_HOME ? path.join(home(), '.codex') : process.env.CODEX_HOME || path.join(home(), '.codex'));

const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : null);
const defaultDials = () => readSource().dials;

// Write one whole-file form. An existing Plain Talk file is updated with the reader's dials kept.
// A file that is something else stays as it is unless force is set, and then a copy is saved first.
export function writeForm(file, fresh, { force = false } = {}) {
  const before = read(file);
  if (before === null) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, fresh);
    return { file, action: 'created' };
  }
  const dials = readDials(before);
  if (dials !== null) {
    const next = withDials(fresh, dials);
    const dialsKept = dials !== defaultDials();
    if (next === before) return { file, action: 'unchanged', dialsKept };
    fs.writeFileSync(file, next);
    return { file, action: 'updated', dialsKept };
  }
  if (!force) return { file, action: 'refused' };
  const backup = `${file}.bak`;
  fs.copyFileSync(file, backup);
  fs.writeFileSync(file, fresh);
  return { file, action: 'replaced', backup };
}

export function removeForm(file) {
  if (!fs.existsSync(file)) return { file, action: 'absent' };
  const dials = readDials(read(file));
  if (dials === null) return { file, action: 'refused' };
  fs.rmSync(file);
  return { file, action: 'removed', dialsLost: dials !== defaultDials() };
}

export const installClaude = (project, opts) => writeForm(claudeStyleFile(project), render().claude, opts);
export const uninstallClaude = (project) => removeForm(claudeStyleFile(project));
export const installCursor = (folder, opts) => writeForm(cursorRuleFile(folder), render().cursor, opts);
export const uninstallCursor = (folder) => removeForm(cursorRuleFile(folder));

function findBlock(text) {
  const a = markerAt(text, BLOCK_START);
  const b = markerAt(text, BLOCK_END, a + 1);
  if (a === -1 || b === -1) return null;
  return { a, b: b + BLOCK_END.length };
}

// Add the block to an AGENTS.md, or update the block that is already there. The rest of the file is never changed.
export function installAgents(folder) {
  const file = agentsFile(folder);
  const block = render().agents.trimEnd();
  const before = read(file);
  if (before === null) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${block}\n`);
    return { file, action: 'created' };
  }
  const at = findBlock(before);
  if (!at) {
    const gap = before.trim() === '' ? '' : `${before.trimEnd()}\n\n`;
    fs.writeFileSync(file, `${gap}${block}\n`);
    return { file, action: 'added' };
  }
  const dials = readDials(before.slice(at.a, at.b));
  const next = `${before.slice(0, at.a)}${withDials(block, dials)}${before.slice(at.b)}`;
  const dialsKept = dials !== null && dials !== defaultDials();
  if (next === before) return { file, action: 'unchanged', dialsKept };
  fs.writeFileSync(file, next);
  return { file, action: 'updated', dialsKept };
}

export function uninstallAgents(folder) {
  const file = agentsFile(folder);
  const before = read(file);
  if (before === null) return { file, action: 'absent' };
  const at = findBlock(before);
  if (!at) return { file, action: 'absent' };
  const rest = `${before.slice(0, at.a).trimEnd()}\n${before.slice(at.b).replace(/^\n+/, '\n')}`.trim();
  if (rest === '') { fs.rmSync(file); return { file, action: 'removed', fileRemoved: true }; }
  fs.writeFileSync(file, `${rest}\n`);
  return { file, action: 'removed', fileRemoved: false };
}

// Claude Code keeps the chosen style under "outputStyle" in its settings file.
export function turnOn(project) {
  const file = claudeSettingsFile(project);
  let settings = {};
  const before = read(file);
  if (before !== null && before.trim() !== '') {
    try { settings = JSON.parse(before); } catch { return { file, action: 'unreadable' }; }
    if (settings === null || typeof settings !== 'object' || Array.isArray(settings)) return { file, action: 'unreadable' };
  }
  if (settings.outputStyle === NAME) return { file, action: 'unchanged' };
  const was = settings.outputStyle;
  settings.outputStyle = NAME;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`);
  return { file, action: 'on', was };
}

export function turnOff(project) {
  const file = claudeSettingsFile(project);
  const before = read(file);
  if (before === null) return { file, action: 'absent' };
  let settings;
  try { settings = JSON.parse(before); } catch { return { file, action: 'unreadable' }; }
  if (!settings || settings.outputStyle !== NAME) return { file, action: 'absent' };
  delete settings.outputStyle;
  fs.writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`);
  return { file, action: 'off' };
}

function describe(file, fresh, isBlock) {
  const text = read(file);
  if (text === null) return { file, installed: false };
  let mine = text;
  if (isBlock) {
    const at = findBlock(text);
    if (!at) return { file, installed: false };
    mine = `${text.slice(at.a, at.b)}\n`;
  }
  const dials = readDials(mine);
  if (dials === null) return { file, installed: false, note: 'A file with this name is here, and it is something else.' };
  return { file, installed: true, upToDate: withDials(fresh, dials) === mine, dialsChanged: dials !== defaultDials(), dials: dials.split('\n') };
}

export function status(folder = process.cwd()) {
  const out = render();
  // Claude Code lets a project's settings.local.json win over its settings.json, and both win over the home settings.
  const pick = (file) => { try { return JSON.parse(read(file) || '{}').outputStyle || null; } catch { return null; } };
  const setting = (project) => pick(claudeSettingsFile(project)) || (project ? pick(path.join(claudeFolder(project), 'settings.json')) : null);
  return {
    folder: expand(folder),
    claudeCode: {
      everywhere: { ...describe(claudeStyleFile(), out.claude), on: setting() === NAME, chosenStyle: setting() },
      inFolder: { ...describe(claudeStyleFile(folder), out.claude), on: setting(folder) === NAME, chosenStyle: setting(folder) },
    },
    codex: { everywhere: describe(agentsFile(codexFolder()), out.agents, true) },
    agentsFile: { inFolder: describe(agentsFile(folder), out.agents, true) },
    cursor: { inFolder: describe(cursorRuleFile(folder), out.cursor) },
    found: {
      claudeCodeFolder: fs.existsSync(claudeFolder()),
      codexFolder: fs.existsSync(codexFolder()),
      cursorFolderHere: fs.existsSync(path.join(expand(folder), '.cursor')),
    },
  };
}
