// Plain Talk: the mechanical wording check, from rules/anti-ai-writing.json. A reader still judges the sentences.
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from './forms.mjs';

export function checkWording(text) {
  const rules = JSON.parse(fs.readFileSync(path.join(REPO, 'rules', 'anti-ai-writing.json'), 'utf8'));
  // Code and commands are exact text, so they are left out of the check.
  const prose = text.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ');
  const lower = prose.toLowerCase().replace(/[\u2018\u2019]/g, "'");
  const fixes = [];
  for (const p of rules.punctuation || []) {
    if (new RegExp(p.pattern).test(prose)) fixes.push(`${p.id}: ${p.fix}`);
  }
  if (prose.includes(String.fromCharCode(0x2013))) fixes.push('en dash: Use a comma, a colon, a period or "to".');
  for (const w of rules.words || []) {
    const re = new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
    if (re.test(lower)) fixes.push(`"${w}" reads as machine writing. See rules/anti-ai-writing.md.`);
  }
  for (const ph of rules.phrases || []) {
    if (lower.includes(ph)) fixes.push(`"${ph}" reads as machine writing. See rules/anti-ai-writing.md.`);
  }
  return fixes;
}
