#!/usr/bin/env node
// Orbit project validation (run with: pnpm validate)
//  1. No Airtable names, namespaces or values in code, tokens or stories.
//  2. Component CSS references only --orbit-* tokens that exist in tokens.json.
//  3. Component CSS contains no raw colours / px values, except lines marked "DECISION".
//  4. Verified tokens carry a Figma source; report token status counts.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectTokens, validateTokens } from '../tokens/scripts/build-tokens.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const rel = p => path.relative(root, p).replaceAll('\\', '/');

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'storybook-static' || e.name.startsWith('.git')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, exts, out);
    else if (exts.some(x => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

// 1. Foreign namespace check (code + tokens + stories; docs may mention the reference repo by name)
const codeFiles = [
  ...walk(path.join(root, 'src'), ['.ts', '.tsx', '.css']),
  ...walk(path.join(root, 'tokens'), ['.ts', '.css', '.json', '.mjs']),
  ...walk(path.join(root, 'apps', 'storybook'), ['.ts', '.tsx', '.mdx', '.css'])
];
for (const f of codeFiles) {
  const text = fs.readFileSync(f, 'utf8');
  if (/airtable/i.test(text)) problems.push(`${rel(f)}: contains "airtable"`);
}

// 2 + 3. Component stylesheet checks
const doc = JSON.parse(fs.readFileSync(path.join(root, 'tokens', 'tokens.json'), 'utf8'));
const defined = new Set(collectTokens(doc).map(t => t.cssVar));
const cssFiles = walk(path.join(root, 'src', 'components'), ['.css']);
let referenced = 0;
for (const f of cssFiles) {
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  let inComment = false;
  lines.forEach((raw, i) => {
    let line = raw;
    // strip comments (single and multi-line) before checking values
    if (inComment) { const end = line.indexOf('*/'); if (end === -1) return; line = line.slice(end + 2); inComment = false; }
    const isDecision = /DECISION/.test(raw);
    line = line.replace(/\/\*.*?\*\//g, '');
    const open = line.indexOf('/*');
    if (open !== -1) { line = line.slice(0, open); inComment = true; }

    for (const m of line.matchAll(/var\(\s*(--[a-z0-9_-]+)/gi)) {
      const name = m[1];
      if (name.startsWith('--_')) continue; // private routing variable
      if (!name.startsWith('--orbit-')) problems.push(`${rel(f)}:${i + 1}: non-Orbit variable ${name}`);
      else if (!defined.has(name)) problems.push(`${rel(f)}:${i + 1}: ${name} is not defined in tokens.json`);
      else referenced++;
    }
    if (isDecision) return;
    if (/#[0-9a-f]{3,8}\b/i.test(line)) problems.push(`${rel(f)}:${i + 1}: raw hex colour`);
    if (/\b(rgb|rgba|hsl|hsla)\(/i.test(line)) problems.push(`${rel(f)}:${i + 1}: raw colour function`);
    if (/(?<![\w-])\d*\.?\d+(px|rem|em)\b/.test(line)) problems.push(`${rel(f)}:${i + 1}: raw length value`);
  });
}

// 4. Token registry
const { errors, counts, total } = validateTokens(doc);
errors.forEach(e => problems.push(`tokens.json: ${e}`));

console.log(`Checked ${codeFiles.length} code files, ${cssFiles.length} component stylesheets (${referenced} token references).`);
console.log(`Tokens: ${total} slots — verified ${counts.verified}, decision ${counts.decision}, unverified ${counts.unverified}, not-found ${counts['not-found']}.`);
if (counts.verified === 0) console.log('NOTE: no token is verified yet — components have no Figma values applied.');
if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  problems.forEach(p => console.error('  - ' + p));
  process.exit(1);
}
console.log('Validation passed.');
