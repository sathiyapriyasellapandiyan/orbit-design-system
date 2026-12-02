#!/usr/bin/env node
// Convert a figma-export.json (made by the read-only "Design Data Exporter" plugin)
// into a compact, reviewable values file for the Orbit components in scope.
//
//   node scripts/extract-from-figma-export.mjs <export.json> [more-exports.json ...]
//
// Output: ../analysis/raw/figma-values.json
// This step does NOT change tokens.json. Filling token values is a separate, reviewed step,
// so that nothing is marked "verified" without a person checking the mapping.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SETS = {
  '92:1340': 'Button',
  '311:260': 'InputField',
  '313:183': '_Text',
  '9:3221': 'Checkbox',
  '1:2969': 'Checkbox with text'
};

const here = path.dirname(fileURLToPath(import.meta.url));
// One or more exports (e.g. one per Figma page when the plugin is run on a selection).
const inputs = process.argv.length > 2 ? process.argv.slice(2) : [path.resolve(here, '..', '..', 'figma-export.json')];
for (const input of inputs) {
  if (!fs.existsSync(input)) {
    console.error(`Export not found: ${input}\nRun the "Design Data Exporter (read-only)" plugin in Figma and save the JSON first.`);
    process.exit(1);
  }
}
const exports = inputs.map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
const exp = {
  exportInfo: exports[0].exportInfo,
  summary: exports[0].summary,
  pages: exports.flatMap(e => e.pages ?? []),
  externalVariables: exports.flatMap(e => e.externalVariables ?? []),
  externalStyles: exports.flatMap(e => e.externalStyles ?? [])
};

const index = new Map();
(function walk(nodes) {
  for (const n of nodes ?? []) {
    index.set(n.id, n);
    walk(n.children);
  }
})((exp.pages ?? []).flatMap(p => p.children ?? []));

const paint = arr => (Array.isArray(arr) ? arr.filter(p => p.visible !== false).map(p => p.type === 'SOLID'
  ? `${p.color.hex}${p.color.alpha !== 1 ? '@' + p.color.alpha : ''}${p.opacity !== 1 ? ' op' + p.opacity : ''}${p.boundVariables?.color ? ' {' + p.boundVariables.color.id + '}' : ''}`
  : p.type) : arr);

function props(n) {
  const o = { type: n.type, size: `${n.width}x${n.height}` };
  if (n.visible === false) return { ...o, hidden: true };
  if (n.layoutMode && n.layoutMode !== 'NONE') o.layout = { mode: n.layoutMode, padding: [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft], gap: n.itemSpacing, primary: n.primaryAxisAlignItems, counter: n.counterAxisAlignItems };
  if (n.cornerRadius === 'MIXED') o.radius = [n.topLeftRadius, n.topRightRadius, n.bottomRightRadius, n.bottomLeftRadius];
  else if (n.cornerRadius) o.radius = n.cornerRadius;
  const f = paint(n.fills); if (f && f.length) o.fills = f;
  const s = paint(n.strokes); if (s && s.length) { o.strokes = s; o.strokeWeight = n.strokeWeight; o.strokeAlign = n.strokeAlign; }
  if (Array.isArray(n.effects) && n.effects.length) o.effects = n.effects.filter(e => e.visible !== false).map(e => ({ type: e.type, color: e.color?.hex, alpha: e.color?.alpha, offset: e.offset, radius: e.radius, spread: e.spread }));
  if (n.opacity !== undefined && n.opacity !== 1) o.opacity = n.opacity;
  for (const k of ['fillStyleId', 'strokeStyleId', 'effectStyleId', 'textStyleId']) if (n[k]) o[k] = n[k];
  if (n.boundVariables && Object.keys(n.boundVariables).length) o.boundVariables = n.boundVariables;
  if (n.type === 'TEXT') {
    o.text = n.characters;
    o.font = n.fontName === 'MIXED' ? 'MIXED' : `${n.fontName?.family} ${n.fontName?.style}`;
    o.fontSize = n.fontSize;
    o.fontWeight = n.fontWeight;
    o.lineHeight = n.lineHeight;
    o.letterSpacing = n.letterSpacing;
    if (n.textCase && n.textCase !== 'ORIGINAL') o.textCase = n.textCase;
  }
  if (n.type === 'INSTANCE' && n.mainComponent) o.instanceOf = (n.mainComponent.componentSetName ? n.mainComponent.componentSetName + ' / ' : '') + n.mainComponent.name;
  if (n.componentPropertyReferences && Object.keys(n.componentPropertyReferences).length) o.propertyRefs = n.componentPropertyReferences;
  return o;
}

function flatten(n, pathKey = '.', out = {}) {
  out[pathKey] = props(n);
  if (n.visible === false) return out;
  const seen = {};
  for (const c of n.children ?? []) {
    seen[c.name] = (seen[c.name] ?? 0) + 1;
    flatten(c, `${pathKey}>${c.name}${seen[c.name] > 1 ? '#' + seen[c.name] : ''}`, out);
  }
  return out;
}

const result = {
  source: { inputs: inputs.map(f => path.basename(f)), exportedAt: exp.exportInfo?.exportedAt, fileName: exp.exportInfo?.fileName, fileKey: exp.exportInfo?.fileKey },
  variablesInFile: exp.summary?.localVariables ?? null,
  externalVariables: exp.externalVariables ?? [],
  externalStyles: exp.externalStyles ?? [],
  components: {}
};
const missing = [];
for (const [id, name] of Object.entries(SETS)) {
  let node = index.get(id);
  let matchedBy = 'id';
  if (!node) {
    // Fallback: a duplicated file may have new node IDs. Match by exact component name, and say so.
    node = [...index.values()].find(n => (n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && !n.variantProperties)) && n.name === name);
    matchedBy = 'name';
  }
  if (!node) { missing.push(`${name} (${id})`); continue; }
  if (matchedBy === 'name') console.warn(`  ${name}: matched by NAME (export id ${node.id}, original id ${id}) — confirm before using values.`);
  const variants = node.type === 'COMPONENT_SET' ? node.children : [node];
  result.components[name] = {
    id: node.id,
    originalId: id,
    matchedBy,
    variants: variants.map(v => ({ id: v.id, name: v.name, layers: flatten(v) }))
  };
}

const out = path.resolve(here, '..', '..', 'analysis', 'raw', 'figma-values.json');
fs.writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
console.log(`Wrote ${path.relative(process.cwd(), out)}`);
for (const [name, c] of Object.entries(result.components)) console.log(`  ${name}: ${c.variants.length} variant(s)`);
if (missing.length) {
  console.error(`Not found in export by id or name: ${missing.join(', ')}`);
  process.exitCode = 1;
}
