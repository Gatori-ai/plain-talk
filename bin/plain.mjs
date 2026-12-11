#!/usr/bin/env node
// Plain Talk: the command line. One case per command.
import fs from 'node:fs';
import path from 'node:path';
import { NAME, build, outOfStep } from '../src/forms.mjs';
import {
  installClaude, uninstallClaude, installAgents, uninstallAgents, installCursor, uninstallCursor,
  turnOn, turnOff, status, claudeStyleFile,
} from '../src/install.mjs';
import { checkWording } from '../src/wording.mjs';

const HELP = `Plain Talk

  node bin/plain.mjs install [--on]                  Claude Code, every project: the style goes in your output-styles folder
  node bin/plain.mjs install --project [folder]      Claude Code, one project only (this folder when none is named)
  node bin/plain.mjs install --agents <folder>       Codex, Cursor and others: add the block to AGENTS.md in <folder>
  node bin/plain.mjs install --cursor <folder>       Cursor: write .cursor/rules/plain-talk.mdc in <folder>
  node bin/plain.mjs uninstall [same flags]          take it out again
  node bin/plain.mjs status [--folder <folder>]      where Plain Talk is installed, as JSON, with the dials
  node bin/plain.mjs build                           write every form again from source/plain-talk.md
  node bin/plain.mjs check <file>                    words and marks to fix in a piece of writing

--on also chooses the style in Claude Code's settings, so the next session uses it.
--force replaces a file with the same name that is something else. A copy is saved beside it first.
Running install a second time updates the style and keeps the dials the reader changed.
For Codex in every project, the folder is ~/.codex. A folder may start with ~, quoted or bare.
status looks at the home folder and at one project folder: the one you name, or the current one.`;

function flags(args) {
  const out = { _: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const next = args[i + 1];
      if (next === undefined || next.startsWith('--')) out[a.slice(2)] = true;
      else out[a.slice(2)] = args[++i];
    } else out._.push(a);
  }
  return out;
}

const kept = (r) => (r.dialsKept ? ' The dials you changed are kept.' : '');

function sayWrite(r, what) {
  switch (r.action) {
    case 'created': console.log(`Installed ${what}: ${r.file}`); break;
    case 'added': console.log(`Added ${what} to the end of ${r.file}. The rest of the file is unchanged.`); break;
    case 'updated': console.log(`Updated ${what}: ${r.file}.${kept(r)}`); break;
    case 'unchanged': console.log(`Already up to date: ${r.file}.${kept(r)}`); break;
    case 'replaced': console.log(`Replaced ${r.file}. The file that was there is saved as ${r.backup}`); break;
    case 'refused':
      console.log(`Stopped. ${r.file} already exists and is a different file, so it was left alone.\nRun the same command with --force to replace it. A copy is saved beside it first.`);
      process.exitCode = 1;
      break;
  }
}

function sayRemove(r, what) {
  switch (r.action) {
    case 'removed':
      if (r.fileRemoved === false) console.log(`Removed ${what} from ${r.file}. The rest of the file is unchanged.`);
      else console.log(`Removed ${what}: ${r.file}${r.dialsLost ? '\nThe dials you had changed went with it.' : ''}`);
      break;
    case 'absent': console.log(`Nothing to remove: ${what} is absent from ${r.file}`); break;
    case 'refused':
      console.log(`Stopped. ${r.file} is a different file with the same name, so it was left alone.`);
      process.exitCode = 1;
      break;
  }
}

const [cmd, ...rest] = process.argv.slice(2);
const f = flags(rest);
const folderOf = (v, flag) => {
  if (typeof v !== 'string') throw new Error(`Name the folder: --${flag} <folder>. For Codex in every project, the folder is ~/.codex.`);
  return v;
};

try {
  switch (cmd) {
    case 'build': {
      const written = build();
      console.log(written.length ? `Wrote ${written.join(', ')}` : 'Every form already matches source/plain-talk.md.');
      break;
    }
    case 'install': {
      if (f.agents) {
        sayWrite(installAgents(folderOf(f.agents, 'agents')), 'the Plain Talk block');
        if (!process.exitCode) console.log('It applies from the next session or new chat in that folder. In this session, read the block and follow it now.');
        break;
      }
      if (f.cursor) {
        sayWrite(installCursor(folderOf(f.cursor, 'cursor'), { force: !!f.force }), 'the Plain Talk rule for Cursor');
        if (!process.exitCode) console.log('Cursor applies it to every new chat in that folder. It shows under Settings, Rules.');
        break;
      }
      const project = f.project === true ? process.cwd() : f.project;
      const r = installClaude(project, { force: !!f.force });
      sayWrite(r, `the ${NAME} style for Claude Code`);
      if (process.exitCode) break;
      if (f.on) {
        const on = turnOn(project);
        if (on.action === 'on') console.log(`Turned on in ${on.file}${on.was ? ` (the style was "${on.was}" before)` : ''}.`);
        else if (on.action === 'unchanged') console.log(`Already turned on in ${on.file}.`);
        else console.log(`Could not read ${on.file} as JSON, so it was left alone. Turn the style on by hand:`);
        if (on.action !== 'unreadable') { console.log('Claude Code reads the style when a session starts. Start a new session and it answers in Plain Talk.'); break; }
      }
      console.log(`To turn it on: in Claude Code type /config, choose "Output style", then "${NAME}".\nOr run this command again with --on, which sets "outputStyle": "${NAME}" in Claude Code's settings.\nClaude Code reads the style when a session starts, so start a new session afterward.`);
      break;
    }
    case 'uninstall': {
      if (f.agents) { sayRemove(uninstallAgents(folderOf(f.agents, 'agents')), 'the Plain Talk block'); break; }
      if (f.cursor) { sayRemove(uninstallCursor(folderOf(f.cursor, 'cursor')), 'the Plain Talk rule for Cursor'); break; }
      const project = f.project === true ? process.cwd() : f.project;
      sayRemove(uninstallClaude(project), `the ${NAME} style for Claude Code`);
      const off = turnOff(project);
      if (off.action === 'off') console.log(`Turned off in ${off.file}. Claude Code goes back to its default style in the next session.`);
      break;
    }
    case 'status': {
      console.log(JSON.stringify({ ...status(typeof f.folder === 'string' ? f.folder : process.cwd()), formsOutOfStep: outOfStep() }, null, 2));
      break;
    }
    case 'check': {
      const file = f._[0];
      if (!file) throw new Error('Name the file: node bin/plain.mjs check <file>');
      const fixes = checkWording(fs.readFileSync(path.resolve(file), 'utf8'));
      if (!fixes.length) { console.log('ok: nothing to fix. The sentence shapes in rules/anti-ai-writing.md still take a reader.'); break; }
      for (const x of fixes) console.log(`fix: ${x}`);
      process.exitCode = 1;
      break;
    }
    case undefined: case 'help': case '--help': case '-h':
      console.log(HELP);
      console.log(`\nThe Claude Code style would go to: ${claudeStyleFile()}`);
      break;
    default:
      console.error(`Unknown command "${cmd}".\n\n${HELP}`);
      process.exitCode = 1;
  }
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
