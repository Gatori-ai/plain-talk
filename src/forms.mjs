// Plain Talk: one source file, four forms. build() writes them; inStep() says whether they match.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCE = path.join(REPO, 'source', 'plain-talk.md');
export const NAME = 'Plain Talk';
export const DESCRIPTION = 'Short, clear sentences. The answer first, in your own words for things, with no padding.';
export const SHORT_LIMIT = 1500;

export const DIALS_START = '<!-- plain-talk dials: start -->';
export const DIALS_END = '<!-- plain-talk dials: end -->';
export const BLOCK_START = '<!-- plain-talk: start -->';
export const BLOCK_END = '<!-- plain-talk: end -->';

// Where each form lives in this folder.
export const FORMS = {
  claude: path.join('styles', 'plain-talk.md'),
  agents: path.join('styles', 'agents-block.md'),
  cursor: path.join('styles', 'plain-talk.mdc'),
  prompt: 'PROMPT.md',
};

export function readSource(file = SOURCE) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const parts = {};
  const re = /<!-- part: ([a-z-]+) -->\n([\s\S]*?)(?=<!-- part: [a-z-]+ -->|$)/g;
  for (const m of text.matchAll(re)) parts[m[1]] = m[2].trim();
  for (const need of ['full', 'dials-intro', 'dials', 'short']) {
    if (!parts[need]) throw new Error(`source/plain-talk.md is missing its "${need}" part.`);
  }
  if (parts.short.length > SHORT_LIMIT) {
    throw new Error(`The short part is ${parts.short.length} characters. Chat apps take ${SHORT_LIMIT} at most.`);
  }
  return parts;
}

const dialsSection = (p, heading) => `${heading} Dials\n\n${p['dials-intro']}\n\n${DIALS_START}\n${p.dials}\n${DIALS_END}`;

export function render(parts = readSource()) {
  const claude = `---\nname: ${NAME}\ndescription: ${DESCRIPTION}\nkeep-coding-instructions: true\n---\n\n${parts.full}\n\n${dialsSection(parts, '##')}\n`;
  const deeper = parts.full.replace(/^## /gm, '### ');
  const agents = `${BLOCK_START}\n## How to answer: ${NAME}\n\nThese rules cover every reply you write to the person in conversation.\n\n${deeper}\n\n${dialsSection(parts, '###')}\n${BLOCK_END}\n`;
  const cursor = `---\ndescription: ${NAME}. ${DESCRIPTION}\nalwaysApply: true\n---\n\n# ${NAME}\n\nThese rules cover every reply you write to the person in conversation.\n\n${parts.full}\n\n${dialsSection(parts, '##')}\n`;
  const prompt = `# ${NAME}: the prompt\n\nFor a chat app (ChatGPT, Claude, Gemini). Copy everything below the line into the app's custom instructions box, the one that asks how you want it to respond. It is ${parts.short.length} characters, so it fits a ${SHORT_LIMIT}-character box. To change how it answers, edit the text in that box; [TUNE.md](TUNE.md) has lines you can paste in. For an assistant that works in your folders (Claude Code, Codex, Cursor), give it the link instead: "Set up github.com/Gatori-ai/plain-talk for me and turn it on."\n\n---\n\n${parts.short}\n`;
  return { claude, agents, cursor, prompt };
}

export function build(repo = REPO) {
  const out = render(readSource(path.join(repo, 'source', 'plain-talk.md')));
  const written = [];
  for (const [key, rel] of Object.entries(FORMS)) {
    const file = path.join(repo, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (before !== out[key]) { fs.writeFileSync(file, out[key]); written.push(rel); }
  }
  return written;
}

// The forms on disk that differ from what the source would write.
export function outOfStep(repo = REPO) {
  const out = render(readSource(path.join(repo, 'source', 'plain-talk.md')));
  return Object.entries(FORMS)
    .filter(([key, rel]) => {
      const file = path.join(repo, rel);
      return !fs.existsSync(file) || fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== out[key];
    })
    .map(([, rel]) => rel);
}

// The reader's dial lines inside a form, or null when the form has none.
// A marker counts only when it has a line to itself, so a document that mentions one in passing is left alone.
export function markerAt(text, marker, from = 0) {
  for (let i = text.indexOf(marker, from); i !== -1; i = text.indexOf(marker, i + 1)) {
    const before = i === 0 || text[i - 1] === '\n';
    const after = i + marker.length === text.length || text[i + marker.length] === '\n';
    if (before && after) return i;
  }
  return -1;
}

export function readDials(text) {
  const a = markerAt(text, DIALS_START);
  const b = markerAt(text, DIALS_END, a + 1);
  if (a === -1 || b === -1) return null;
  return text.slice(a + DIALS_START.length, b).trim();
}

export function withDials(text, dials) {
  const a = markerAt(text, DIALS_START);
  const b = markerAt(text, DIALS_END, a + 1);
  if (a === -1 || b === -1 || dials === null) return text;
  return `${text.slice(0, a)}${DIALS_START}\n${dials}\n${text.slice(b)}`;
}
