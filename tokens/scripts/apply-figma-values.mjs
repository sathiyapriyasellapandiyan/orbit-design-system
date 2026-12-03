#!/usr/bin/env node
// Build tokens/tokens.json from read-only Figma exports (Design Data Exporter plugin).
//
//   node scripts/apply-figma-values.mjs <button.json> <inputfield.json> <checkbox.json> [...]
//
// Every token below names the exact Figma variant node, layer path and property it comes from.
//  - If Figma binds that property to a library variable, the token becomes an ALIAS of the
//    matching primitive (relationship preserved).
//  - Otherwise the raw Figma value is used.
//  - If the layer/property has no value in Figma, the token is "not-found".
//  - If the layer was not part of the exports, the token stays "unverified".
// Implementation choices are written as status "decision" and listed in README.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE_KEY = 'zMlVb3IiVFD4fzfCtyHxqu';
const here = path.dirname(fileURLToPath(import.meta.url));
const tokensPath = path.resolve(here, '..', 'tokens.json');

const inputs = process.argv.slice(2);
if (!inputs.length) {
  console.error('Usage: node scripts/apply-figma-values.mjs <export.json> [more.json ...]');
  process.exit(1);
}
const exportsData = inputs.map(f => JSON.parse(fs.readFileSync(f, 'utf8')));

// ---------- indexes ----------
const nodes = new Map();
(function walk(list, parent) {
  for (const n of list ?? []) {
    Object.defineProperty(n, '_parent', { value: parent, enumerable: false });
    nodes.set(n.id, n);
    walk(n.children, n);
  }
})(exportsData.flatMap(e => (e.pages ?? []).flatMap(p => p.children ?? [])), null);

// Figma MCP extracts (analysis/raw/figma-mcp-*.json) are recognised by their "sets" + "variables" arrays.
const mcpExtracts = exportsData.filter(e => Array.isArray(e.sets) && Array.isArray(e.variables));

const variables = new Map();
for (const e of exportsData) {
  if (mcpExtracts.includes(e)) continue;
  for (const v of [...(e.externalVariables ?? []), ...(e.variables ?? [])]) if (v.id && !v.unresolved) variables.set(v.id, v);
}
// Library variables read through the MCP, in the same shape as plugin-export variables.
for (const e of mcpExtracts) {
  for (const v of e.variables) {
    if (variables.has(v.id)) continue;
    variables.set(v.id, {
      id: v.id, name: v.name, resolvedType: v.type, remote: v.remote, viaMcp: e.source?.fileKey,
      valuesByMode: { value: v.type === 'COLOR' ? { hex: v.value, alpha: 1 } : v.value }
    });
  }
}
const styles = new Map();
for (const e of exportsData) {
  for (const s of e.externalStyles ?? []) styles.set(s.id, s);
  for (const s of e.textStyles ?? []) styles.set(s.id, { ...s, styleType: 'TEXT' });
}

// ---------- naming ----------
const kebab = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Figma library variable name -> primitive path segments */
function variablePath(name) {
  let m = name.match(/^Color\/([^/]+)\/(.+)$/);
  if (m) {
    const group = kebab(m[1]);
    let rest = m[2].trim();
    let state = '';
    const st = rest.match(/\s*:(hover|active)$/);
    if (st) { state = '-' + st[1]; rest = rest.slice(0, st.index).trim(); }
    let shade = rest.toLowerCase().startsWith(m[1].toLowerCase()) ? rest.slice(m[1].length).trim() : rest;
    shade = shade ? kebab(shade) : 'default';
    return ['color', group, shade + state];
  }
  m = name.match(/^Space\/Space (\d+)$/);
  if (m) return ['space', m[1]];
  m = name.match(/^Border radius\/Radius (\d+|Full)$/);
  if (m) return ['radius', kebab(m[1])];
  return null;
}
/** Figma text style name -> primitive path segments */
function textStylePath(name) {
  const m = name.match(/^Text\/(.+)$/);
  return m ? ['text', kebab(m[1].replace(/\//g, ' '))] : null;
}

const hexOf = c => (c.alpha !== undefined && c.alpha !== 1 ? c.hex + Math.round(c.alpha * 255).toString(16).padStart(2, '0').toUpperCase() : c.hex);
const round = x => Math.round(x * 100) / 100;

// ---------- usage scan (first node using each variable / style) ----------
const firstUse = new Map();
for (const n of nodes.values()) {
  const s = JSON.stringify({ b: n.boundVariables, f: n.fills, s: n.strokes });
  for (const m of s.matchAll(/"(VariableID:[^"]+)"/g)) if (!firstUse.has(m[1])) firstUse.set(m[1], n.id);
  if (typeof n.textStyleId === 'string' && n.textStyleId && !firstUse.has(n.textStyleId)) firstUse.set(n.textStyleId, n.id);
}
// MCP extracts: short variable ids ("4645:101") inside a variant's layers -> that variant's node id
for (const e of mcpExtracts) {
  const byShort = new Map(e.variables.map(v => [v.id.split('/').pop(), v.id]));
  for (const set of e.sets) {
    for (const v of [{ id: set.base.id, d: set.base.nodes }, ...set.diffs.map(x => ({ id: x.id, d: x.d }))]) {
      for (const m of JSON.stringify(v.d).matchAll(/\{(\d+:\d+)\}/g)) {
        const full = byShort.get(m[1]);
        if (full && !firstUse.has(full)) firstUse.set(full, v.id);
      }
    }
  }
}

// ---------- primitives ----------
const doc = {
  meta: {},
  primitive: {},
  semantic: {},
  component: {}
};
const setPath = (root, segs, value) => {
  let o = root;
  for (const s of segs.slice(0, -1)) o = o[s] ??= {};
  o[segs[segs.length - 1]] = value;
};
const getPath = (root, segs) => segs.reduce((o, s) => (o ? o[s] : undefined), root);

const varAlias = new Map(); // variable id -> "{primitive....}"
for (const v of variables.values()) {
  const segs = variablePath(v.name);
  if (!segs) continue;
  const raw = Object.values(v.valuesByMode ?? {})[0];
  const isColor = v.resolvedType === 'COLOR';
  setPath(doc.primitive, segs, {
    $type: isColor ? 'color' : 'dimension',
    $value: isColor ? hexOf(raw) : raw,
    status: 'verified',
    source: { fileKey: FILE_KEY, figmaNodeId: firstUse.get(v.id) ?? null, figmaVariableId: v.id, figmaVariableName: v.name, library: v.remote ? 'remote' : 'local', method: 'figma-library-variable' },
    description: `Figma variable "${v.name}"`
  });
  varAlias.set(v.id, `{primitive.${segs.join('.')}}`);
}

// Text styles: size and line height from the style; weight and family from text runs that use it
const styleAlias = new Map(); // style id -> primitive path string (without property)
const fontFamilies = new Set();
for (const s of styles.values()) {
  if (s.styleType !== 'TEXT') continue;
  const segs = textStylePath(s.name);
  if (!segs) continue;
  const user = [...nodes.values()].find(n => n.textStyleId === s.id);
  const seg = user?.textSegments?.[0];
  if (seg?.fontName?.family) fontFamilies.add(seg.fontName.family);
  const src = extra => ({ fileKey: FILE_KEY, figmaNodeId: user?.id ?? null, figmaStyleId: s.id, figmaStyleName: s.name, method: 'figma-library-text-style', ...extra });
  setPath(doc.primitive, [...segs, 'font-size'], { $type: 'dimension', $value: s.fontSize, status: 'verified', source: src(), description: `${s.name} font size` });
  setPath(doc.primitive, [...segs, 'line-height'], { $type: 'dimension', $value: s.lineHeight?.unit === 'PIXELS' ? s.lineHeight.value : null, status: s.lineHeight?.unit === 'PIXELS' ? 'verified' : 'unverified', source: src(), description: `${s.name} line height` });
  setPath(doc.primitive, [...segs, 'font-weight'], seg?.fontWeight
    ? { $type: 'fontWeight', $value: seg.fontWeight, status: 'verified', source: src({ readFrom: 'text run using the style' }), description: `${s.name} weight (${seg.fontName?.style})` }
    : { $type: 'fontWeight', $value: null, status: 'unverified', source: src(), description: `${s.name} weight` });
  styleAlias.set(s.id, `primitive.${segs.join('.')}`);
}

// Library text styles that only the Figma MCP readings use (e.g. Text/Small/Regular).
// Size and line height come from the style; the weight from a text layer that uses it.
for (const e of mcpExtracts) {
  for (const s of e.styles ?? []) {
    if (styleAlias.has(s.id)) continue;
    const segs = textStylePath(s.name);
    if (!segs) continue;
    const short = s.id.split(',').pop();
    let user = null;
    for (const set of e.sets) {
      for (const v of [{ id: set.base.id, layers: set.base.nodes }, ...set.diffs.map(d => ({ id: d.id, layers: d.d }))]) {
        for (const n of Object.values(v.layers)) if (n && n.ts === short && n.font) { user = { id: v.id, font: n.font }; break; }
        if (user) break;
      }
      if (user) break;
    }
    const weight = user ? Number(user.font.match(/ w(\d+)$/)?.[1]) : null;
    const src = extra => ({ fileKey: e.source?.fileKey ?? null, figmaNodeId: user?.id ?? null, figmaStyleId: s.id, figmaStyleName: s.name, method: 'figma-mcp-text-style', ...extra });
    setPath(doc.primitive, [...segs, 'font-size'], { $type: 'dimension', $value: s.size, status: 'verified', source: src(), description: `${s.name} font size` });
    setPath(doc.primitive, [...segs, 'line-height'], { $type: 'dimension', $value: s.lh?.unit === 'PIXELS' ? s.lh.value : null, status: s.lh?.unit === 'PIXELS' ? 'verified' : 'unverified', source: src(), description: `${s.name} line height` });
    setPath(doc.primitive, [...segs, 'font-weight'], weight
      ? { $type: 'fontWeight', $value: weight, status: 'verified', source: src({ readFrom: 'text layer using the style' }), description: `${s.name} weight` }
      : { $type: 'fontWeight', $value: null, status: 'unverified', source: src(), description: `${s.name} weight` });
    styleAlias.set(s.id, `primitive.${segs.join('.')}`);
  }
}

// Font family (read from text runs)
const anyText = [...nodes.values()].find(n => n.type === 'TEXT' && n.textSegments?.[0]?.fontName?.family);
for (const n of nodes.values()) if (n.type === 'TEXT') for (const sg of n.textSegments ?? []) if (sg.fontName?.family) fontFamilies.add(sg.fontName.family);
if (fontFamilies.size !== 1) console.warn(`warning: ${fontFamilies.size} font families found: ${[...fontFamilies].join(', ')}`);
setPath(doc.primitive, ['font', 'family', 'base'], {
  $type: 'fontFamily',
  $value: `"${[...fontFamilies][0]}"`,
  status: 'verified',
  source: { fileKey: FILE_KEY, figmaNodeId: anyText?.id ?? null, figmaProperty: 'textSegments.fontName.family', method: 'figma-export' },
  description: 'Font family used by every text layer in Button, InputField and Checkbox. Commercial typeface: a web licence is needed to load it.'
});
setPath(doc.primitive, ['font', 'family', 'fallback'], {
  $type: 'fontFamily',
  $value: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  status: 'decision',
  source: null,
  description: 'DECISION: system fallback used until the Circular20 web font is licensed and loaded.'
});

// ---------- reading component values ----------
const variantName = id => nodes.get(id)?.name ?? null;
function at(variantId, layer) {
  let n = nodes.get(variantId);
  if (!n) return null;
  for (const seg of (layer ?? '').split('>').filter(Boolean)) {
    n = (n.children ?? []).find(c => c.name === seg);
    if (!n) return null;
  }
  return n;
}
function firstPaint(list) {
  if (!Array.isArray(list)) return null;
  return list.find(p => p.visible !== false && p.type === 'SOLID') ?? null;
}
function read(n, prop) {
  switch (prop) {
    case 'fill':
    case 'stroke': {
      const p = firstPaint(prop === 'fill' ? n.fills : n.strokes);
      if (!p) return { value: null };
      return { value: hexOf({ hex: p.color.hex, alpha: (p.color.alpha ?? 1) * (p.opacity ?? 1) }), variableId: p.boundVariables?.color?.id };
    }
    case 'radius': {
      const v = n.cornerRadius === 'MIXED' ? n.topLeftRadius : n.cornerRadius;
      return { value: v ?? null, variableId: n.boundVariables?.topLeftRadius?.id };
    }
    case 'paddingTop': case 'paddingLeft': case 'paddingRight': case 'itemSpacing': case 'strokeWeight':
      return { value: n[prop] ?? null, variableId: n.boundVariables?.[prop]?.id };
    case 'width': case 'height':
      return { value: n[prop] === undefined ? null : round(n[prop]) };
    case 'fontSize': case 'lineHeight': case 'fontWeight': {
      const styleKey = { fontSize: 'font-size', lineHeight: 'line-height', fontWeight: 'font-weight' }[prop];
      if (typeof n.textStyleId === 'string' && styleAlias.has(n.textStyleId)) return { alias: `{${styleAlias.get(n.textStyleId)}.${styleKey}}`, styleId: n.textStyleId };
      const seg = n.textSegments?.[0] ?? {};
      if (prop === 'lineHeight') { const lh = seg.lineHeight ?? n.lineHeight; return { value: lh?.unit === 'PIXELS' ? lh.value : null }; }
      return { value: seg[prop] ?? n[prop] ?? null };
    }
    case 'fontFamily':
      return { alias: '{primitive.font.family.base}' };
    default:
      throw new Error('unknown property ' + prop);
  }
}

const TYPE_OF = { fill: 'color', stroke: 'color', fontWeight: 'fontWeight', fontFamily: 'fontFamily' };
function fig(variantId, layer, prop, description) {
  const $type = TYPE_OF[prop] ?? 'dimension';
  const n = at(variantId, layer);
  const base = { fileKey: FILE_KEY, figmaVariant: variantName(variantId), figmaLayer: layer || '.', figmaProperty: prop };
  if (!n) {
    return { $type, $value: null, status: 'unverified', source: { ...base, figmaNodeId: variantId, method: 'not-in-export' }, description };
  }
  const r = read(n, prop);
  const source = { ...base, figmaNodeId: n.id, method: 'figma-export' };
  if (r.variableId) source.figmaVariableId = r.variableId;
  if (r.styleId) source.figmaStyleId = r.styleId;
  if (r.alias) return { $type, $value: r.alias, status: 'verified', source, description };
  if (r.value === null || r.value === undefined) return { $type, $value: null, status: 'not-found', source, description };
  if (r.variableId && varAlias.has(r.variableId)) return { $type, $value: varAlias.get(r.variableId), status: 'verified', source, description };
  return { $type, $value: r.value, status: 'verified', source, description };
}
const decision = ($type, $value, description) => ({ $type, $value, status: 'decision', source: null, description: 'DECISION: ' + description });
const pending = ($type, figmaNodeId, figmaProperty, description) => ({ $type, $value: null, status: 'unverified', source: { fileKey: FILE_KEY, figmaNodeId, figmaProperty, method: 'not-in-export' }, description });

// ---------- semantic ----------
doc.semantic.focus = {
  'ring-color': fig('9:3252', 'Outline', 'stroke', 'Focus ring colour (Checkbox State=Focus outline)'),
  'ring-width': fig('9:3252', 'Outline', 'strokeWeight', 'Focus ring width (Checkbox State=Focus outline)')
};

// ---------- Button ----------
const B = {
  sizes: { small: ['92:1365', '92:1413'], normal: ['92:1341', '92:1407'], large: ['92:1389', '92:1419'] },
  types: {
    primary: ['92:1341', '92:1349', '92:1357'],
    'primary-subtle': ['92:1425', '92:1433', '92:1441'],
    secondary: ['92:1509', '92:1517', '92:1525'],
    critical: ['92:1677', '92:1685', '92:1693'],
    'critical-subtle': ['92:1761', '92:1769', '92:1777'],
    white: ['92:1593', '92:1601', '92:1609']
  }
};
const button = {
  'font-family': fig('92:1341', 'Label', 'fontFamily', 'Label font family')
};
for (const [size, [id, iconOnlyId]] of Object.entries(B.sizes)) {
  button[size] = {
    height: fig(id, '', 'height', `Height, Size=${size}`),
    padding: fig(id, '', 'paddingTop', `Padding on all sides, Size=${size}`),
    'label-spacer': fig(id, 'Start spacing', 'width', `Extra space each side of the label (Start/End spacing), Size=${size}`),
    gap: fig(id, '', 'itemSpacing', `Gap between children, Size=${size}`),
    radius: fig(id, '', 'radius', `Corner radius, Size=${size}`),
    'font-size': fig(id, 'Label', 'fontSize', `Label font size, Size=${size}`),
    'line-height': fig(id, 'Label', 'lineHeight', `Label line height, Size=${size}`),
    'font-weight': fig(id, 'Label', 'fontWeight', `Label font weight, Size=${size}`),
    'icon-size': fig(iconOnlyId, 'Icon', 'width', `Icon size, Size=${size}`),
    // Small/Normal wrap IconLeft/IconRight in a frame with 4px padding on the label side.
    // Large places the icon directly (no wrapper), so Figma has no such spacing there.
    'icon-spacing': at(id, 'IconLeft Wrapper')
      ? fig(id, 'IconLeft Wrapper', 'paddingRight', `Space between icon and label spacer (IconLeft/IconRight Wrapper padding), Size=${size}`)
      : { $type: 'dimension', $value: null, status: 'not-found', source: { fileKey: FILE_KEY, figmaNodeId: id, figmaVariant: variantName(id), figmaLayer: 'IconLeft (no wrapper)', figmaProperty: 'paddingRight', method: 'figma-export' }, description: `No icon wrapper in Figma, Size=${size}: icon sits directly next to the label spacer` },
    'icon-only-width': fig(iconOnlyId, '', 'width', `Icon-only button width, Size=${size}`)
  };
}
for (const [type, ids] of Object.entries(B.types)) {
  button[type] = {};
  ['', '-hover', '-active'].forEach((suffix, i) => {
    button[type]['background' + suffix] = fig(ids[i], '', 'fill', `Background, ${variantName(ids[i])}`);
    button[type]['foreground' + suffix] = fig(ids[i], 'Label', 'fill', `Label colour, ${variantName(ids[i])}`);
  });
}
button.focus = {
  'ring-color': decision('color', '{primitive.color.blue.normal}', 'Button has no focus design in Figma; use Blue Normal so the ring is visible on every Button type.'),
  'ring-width': decision('dimension', '{semantic.focus.ring-width}', 'Button focus ring width reuses the Checkbox focus ring width.'),
  'ring-offset': decision('dimension', 2, 'Gap between Button and its focus ring.')
};

// ---------- Input (Figma InputField) ----------
const I = { def: '311:261', help: '311:269', error: '311:278', focus: '311:287', helpFocus: '311:296', errorFocus: '311:312', disabled: '311:327' };
const input = {
  'font-family': fig(I.def, 'Label>Label', 'fontFamily', 'Font family'),
  'stack-gap': fig(I.help, '', 'itemSpacing', 'Gap between label row and field'),
  label: {
    'font-size': fig(I.def, 'Label>Label', 'fontSize', 'Label font size'),
    'line-height': fig(I.def, 'Label>Label', 'lineHeight', 'Label line height'),
    'font-weight': fig(I.def, 'Label>Label', 'fontWeight', 'Label font weight'),
    color: fig(I.def, 'Label>Label', 'fill', 'Label colour'),
    'icon-size': fig(I.help, 'Label>Icon', 'width', 'Help / error icon size'),
    'icon-gap': fig(I.help, 'Label', 'itemSpacing', 'Gap between icon and label'),
    'icon-inset': fig(I.helpFocus, 'Wrapper', 'paddingLeft', 'Left inset of the label row when an icon is shown'),
    'icon-color-help': fig(I.help, 'Label>Icon>Glyph', 'fill', 'Help icon colour (Information Circle)'),
    'icon-color-error': fig(I.error, 'Label>Icon>Glyph', 'fill', 'Error icon colour (Alert Circle)')
  },
  field: {
    'padding-y': fig(I.help, 'Input', 'paddingTop', 'Field vertical padding (8 of 9 variants; Default/unfocused uses 10 — see README)'),
    'padding-x': fig(I.help, 'Input', 'paddingLeft', 'Field horizontal padding'),
    gap: fig(I.help, 'Input', 'itemSpacing', 'Gap between prefix, text and suffix'),
    radius: fig(I.help, 'Input', 'radius', 'Field corner radius'),
    'border-width': fig(I.def, 'Input', 'strokeWeight', 'Field border width'),
    background: fig(I.def, 'Input', 'fill', 'Field background'),
    'border-color': fig(I.def, 'Input', 'stroke', 'Field border, Type=Default'),
    'border-color-help': fig(I.help, 'Input', 'stroke', 'Field border, Type=Help'),
    'border-color-focus': fig(I.focus, 'Input', 'stroke', 'Field border, Focus=True'),
    'border-color-error': fig(I.error, 'Input', 'stroke', 'Field border, Type=Error'),
    'background-disabled': fig(I.disabled, 'Input', 'fill', 'Field background, Disabled=True'),
    'border-color-disabled': fig(I.disabled, 'Input', 'stroke', 'Field border, Disabled=True'),
    'font-size': fig(I.def, 'Input>Wrapper>Text>Text', 'fontSize', 'Value text size'),
    'line-height': fig(I.def, 'Input>Wrapper>Text>Text', 'lineHeight', 'Value text line height'),
    'font-weight': fig(I.def, 'Input>Wrapper>Text>Text', 'fontWeight', 'Value text weight'),
    'text-color': fig(I.def, 'Input>Wrapper>Text>Text', 'fill', 'Value text colour'),
    'placeholder-color': fig(I.disabled, 'Input>Wrapper>Text>Text', 'fill', 'Placeholder colour (_Text Placeholder=True)'),
    'text-color-disabled': decision('color', '{primitive.color.ink.light}', 'Value text colour when disabled. Figma only shows the placeholder (Ink Light) in disabled variants; the project owner chose Ink Light for typed text too (2026-12-02).'),
    'icon-size': fig(I.help, 'Input>Wrapper>Prefix', 'width', 'Prefix / suffix icon size'),
    // The Prefix / Suffix layers are hidden in every variant, but their default "Placeholder" glyph is
    // filled #252A31 (not bound to a variable; the glyph layer itself is at 20 % opacity).
    'icon-color': fig(I.help, 'Input>Wrapper>Prefix>Glyph', 'fill', 'Prefix / suffix icon colour (default Placeholder glyph fill)')
  },
  message: {
    'background-help': fig(I.helpFocus, 'Wrapper>Message>Container', 'fill', 'Help bubble background'),
    'background-error': fig(I.errorFocus, 'Wrapper>Message>Container', 'fill', 'Error bubble background'),
    'text-color': fig(I.helpFocus, 'Wrapper>Message>Container>Help message', 'fill', 'Bubble text colour'),
    'font-size': fig(I.helpFocus, 'Wrapper>Message>Container>Help message', 'fontSize', 'Bubble text size'),
    'line-height': fig(I.helpFocus, 'Wrapper>Message>Container>Help message', 'lineHeight', 'Bubble text line height'),
    'font-weight': fig(I.helpFocus, 'Wrapper>Message>Container>Help message', 'fontWeight', 'Bubble text weight'),
    'padding-y': fig(I.helpFocus, 'Wrapper>Message>Container', 'paddingTop', 'Bubble vertical padding'),
    'padding-x': fig(I.helpFocus, 'Wrapper>Message>Container', 'paddingLeft', 'Bubble horizontal padding'),
    gap: fig(I.helpFocus, 'Wrapper>Message>Container', 'itemSpacing', 'Gap between text and close icon'),
    radius: fig(I.helpFocus, 'Wrapper>Message>Container', 'radius', 'Bubble corner radius'),
    'close-size': fig(I.helpFocus, 'Wrapper>Message>Container>Close', 'width', 'Close icon size'),
    'arrow-width': fig(I.helpFocus, 'Wrapper>Message>Arrow>Shape', 'width', 'Arrow width'),
    'arrow-height': fig(I.helpFocus, 'Wrapper>Message>Arrow>Shape', 'height', 'Arrow height'),
    'arrow-inset': fig(I.helpFocus, 'Wrapper>Message>Arrow', 'paddingLeft', 'Arrow inset from the left edge')
  }
};

// ---------- Checkbox with text (1:2969) ----------
// Text layers are found by the Figma component property they display (Label#1:2, Description#1:3),
// not by layer name, so a renamed layer still resolves.
const CT_ID = '1:2969';
function findByPropertyRef(rootId, propPrefix) {
  const root = nodes.get(rootId);
  if (!root) return null;
  let hit = null;
  (function walk(n) {
    if (hit) return;
    const ref = n.componentPropertyReferences?.characters;
    if (n.type === 'TEXT' && typeof ref === 'string' && ref.startsWith(propPrefix)) { hit = n; return; }
    for (const c of n.children ?? []) walk(c);
  })(root);
  return hit;
}
const layerPath = n => {
  const parts = [];
  for (let p = n; p && p.id !== CT_ID; p = p._parent) parts.unshift(p.name);
  return parts.join('>');
};
/** Like fig(), but the layer is located by its component-property link. */
function figText(propPrefix, prop, description) {
  const n = findByPropertyRef(CT_ID, propPrefix);
  if (!n) return pending(TYPE_OF[prop] ?? 'dimension', CT_ID, `${propPrefix} ${prop}`, description + ' — "Checkbox with text" not in export');
  return fig(CT_ID, layerPath(n), prop, description);
}
/** itemSpacing of the auto-layout frame that directly contains the given text layer */
function figParentGap(propPrefix, description) {
  const n = findByPropertyRef(CT_ID, propPrefix);
  if (!n || !n._parent) return pending('dimension', CT_ID, 'itemSpacing', description + ' — "Checkbox with text" not in export');
  return fig(CT_ID, n._parent.id === CT_ID ? '' : layerPath(n._parent), 'itemSpacing', description);
}

// ---------- Checkbox ----------
const C = { no: '9:3258', yes: '9:3247', focusNo: '9:3252', errorNo: '9:3255', disabledNo: '9:3250', disabledYes: '9:3236' };
const checkbox = {
  'control-size': fig(C.no, '', 'width', 'Checkbox frame size (box plus room for the focus / error ring)'),
  gap: nodes.has(CT_ID)
    ? fig(CT_ID, '', 'itemSpacing', 'Gap between box and text (Checkbox with text)')
    : pending('dimension', CT_ID, 'itemSpacing (box / text)', 'Gap between box and text — "Checkbox with text" not exported yet'),
  'text-gap': figParentGap('Label#1:2', 'Gap between label and description'),
  box: {
    size: fig(C.no, 'Shape', 'width', 'Box size'),
    radius: fig(C.no, 'Shape', 'radius', 'Box corner radius'),
    'border-width': fig(C.no, 'Shape', 'strokeWeight', 'Box border width'),
    background: fig(C.no, 'Shape', 'fill', 'Box background, not selected (Figma: no fill)'),
    'border-color': fig(C.no, 'Shape', 'stroke', 'Box border, not selected'),
    'background-selected': fig(C.yes, 'Shape', 'fill', 'Box fill, selected / indeterminate'),
    'border-color-focus': fig(C.focusNo, 'Shape', 'stroke', 'Box border, State=Focus'),
    'border-color-error': fig(C.errorNo, 'Shape', 'stroke', 'Box border, State=Error'),
    'error-ring-color': fig(C.errorNo, 'Outline', 'stroke', 'Ring colour, State=Error'),
    'ring-radius': fig(C.focusNo, 'Outline', 'radius', 'Corner radius of the focus / error ring'),
    'background-disabled': fig(C.disabledNo, 'Shape', 'fill', 'Box fill, disabled'),
    'border-color-disabled': fig(C.disabledNo, 'Shape', 'stroke', 'Box border, disabled'),
    'background-selected-disabled': fig(C.disabledYes, 'Shape', 'fill', 'Box fill, selected and disabled'),
    'icon-size': fig(C.yes, 'Icon', 'width', 'Check / minus icon size'),
    'icon-color': fig(C.yes, 'Icon>Glyph', 'fill', 'Check / minus icon colour'),
    'icon-color-disabled': fig(C.disabledYes, 'Icon>Glyph', 'fill', 'Check / minus icon colour, disabled')
  },
  label: {
    'font-size': figText('Label#1:2', 'fontSize', 'Label font size'),
    'line-height': figText('Label#1:2', 'lineHeight', 'Label line height'),
    'font-weight': figText('Label#1:2', 'fontWeight', 'Label font weight'),
    color: figText('Label#1:2', 'fill', 'Label colour'),
    'color-disabled': pending('color', CT_ID, 'Label fills (disabled)', 'Label colour when disabled — "Checkbox with text" has no disabled variant in Figma')
  },
  description: {
    'font-size': figText('Description#1:3', 'fontSize', 'Description font size'),
    'line-height': figText('Description#1:3', 'lineHeight', 'Description line height'),
    color: figText('Description#1:3', 'fill', 'Description colour')
  }
};

// ---------- Figma MCP extract: InputField Inline / Password and _Validation ----------
// Values come from analysis/raw/figma-mcp-inputfield-variants-*.json (read-only MCP reading).
// Each token records the set, variant, layer path and property, like the plugin-export tokens.
/** Readers for one saved Figma MCP extract (analysis/raw/figma-mcp-*.json). */
function makeMcpReader(mcp) {
  const MCP_KEY = mcp.source?.fileKey ?? null;
  const fullVar = new Map(mcp.variables.map(v => [v.id.split('/').pop(), v.id]));
  const fullStyle = new Map(mcp.styles.map(s => [s.id.split(',').pop(), s.id]));
  /** Layers of one variant: the base layers with that variant's differences applied. */
  function mcpVariant(setId, variantName) {
    const set = mcp.sets.find(s => s.id === setId);
    if (!set) throw new Error(`MCP extract has no set ${setId}`);
    const layers = JSON.parse(JSON.stringify(set.base.nodes));
    if (set.base.v === variantName) return { id: set.base.id, layers };
    const diff = set.diffs.find(d => d.v === variantName);
    if (!diff) throw new Error(`MCP extract has no variant "${variantName}" in ${set.n}`);
    for (const [p, d] of Object.entries(diff.d)) {
      if (d === 'GONE') { delete layers[p]; continue; }
      const merged = { ...(layers[p] ?? {}), ...d };
      for (const k of Object.keys(merged)) if (merged[k] === null) delete merged[k];
      layers[p] = merged;
    }
    return { id: diff.id, layers };
  }
  const bound = (node, key) => { const m = (node.bv ?? '').match(new RegExp(`(?:^| )${key}=\\{(\\d+:\\d+)\\}`)); return m ? fullVar.get(m[1]) : undefined; };
  function mcpRead(node, prop) {
    const al = node.al ? node.al.match(/p(\d+)\/(\d+)\/(\d+)\/(\d+) g(\d+)/) : null;
    const font = node.font ? node.font.match(/ (\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?) w(\d+)$/) : null;
    const paint = s => { const m = s ? s.match(/^(#[0-9A-F]{6})(?:@[\d.]+)?(?:\{(\d+:\d+)\})?/) : null; return m ? { value: m[1], variableId: m[2] ? fullVar.get(m[2]) : undefined } : { value: null }; };
    switch (prop) {
      case 'fill': return paint(node.f);
      case 'stroke': return paint(node.s);
      case 'width': return { value: node.wh ? Number(node.wh.split('x')[0]) : null };
      case 'height': return { value: node.wh ? Number(node.wh.split('x')[1]) : null };
      case 'x': return { value: node.abs ? Number(node.abs.split(',')[0]) : null };
      case 'y': return { value: node.abs ? Number(node.abs.split(',')[1]) : null };
      case 'itemSpacing': return { value: al ? Number(al[5]) : null, variableId: bound(node, 'itemSpacing') };
      case 'paddingTop': return { value: al ? Number(al[1]) : null, variableId: bound(node, 'pTop') };
      case 'paddingLeft': return { value: al ? Number(al[4]) : null, variableId: bound(node, 'pLeft') };
      case 'radius': return { value: node.r ?? null, variableId: bound(node, 'topLeftR') };
      case 'fontSize': case 'lineHeight': case 'fontWeight': {
        const styleId = node.ts ? fullStyle.get(node.ts) : undefined;
        const key = { fontSize: 'font-size', lineHeight: 'line-height', fontWeight: 'font-weight' }[prop];
        if (styleId && styleAlias.has(styleId)) return { alias: `{${styleAlias.get(styleId)}.${key}}`, styleId };
        if (!font) return { value: null };
        return { value: Number(font[{ fontSize: 1, lineHeight: 2, fontWeight: 3 }[prop]]) };
      }
      default: throw new Error('unknown MCP property ' + prop);
    }
  }
  /** Token from the MCP extract: set id, variant name, layer path ('' = variant root), property. */
  function figMcp(setId, variantName, layer, prop, description, $typeOverride) {
    const $type = $typeOverride ?? TYPE_OF[prop] ?? 'dimension';
    const v = mcpVariant(setId, variantName);
    const node = v.layers[layer ? '.>' + layer : '.'];
    const source = { fileKey: MCP_KEY, figmaNodeId: v.id, figmaVariant: variantName, figmaLayer: layer || '.', figmaProperty: prop, method: 'figma-mcp' };
    if (!node) return { $type, $value: null, status: 'not-found', source, description };
    const r = mcpRead(node, prop);
    if (r.variableId) source.figmaVariableId = r.variableId;
    if (r.styleId) source.figmaStyleId = r.styleId;
    if (r.alias) return { $type, $value: r.alias, status: 'verified', source, description };
    if (r.value === null || r.value === undefined) return { $type, $value: null, status: 'not-found', source, description };
    if (r.variableId && varAlias.has(r.variableId)) return { $type, $value: varAlias.get(r.variableId), status: 'verified', source, description };
    return { $type, $value: r.value, status: 'verified', source, description };
  }
  /** A value computed from two measured Figma values (recorded in the description). */
  function figMcpDerived(setId, variantName, $type, value, how, description) {
    const v = mcpVariant(setId, variantName);
    return { $type, $value: value, status: 'verified', source: { fileKey: MCP_KEY, figmaNodeId: v.id, figmaVariant: variantName, figmaProperty: how, method: 'figma-mcp-derived' }, description };
  }
  return { mcpVariant, figMcp, figMcpDerived };
}

// ---------- "Checkbox with text" (1:2969) from the Figma MCP ----------
// Fills the label / description / gap tokens when no plugin export of 1:2969 was given.
const mcpCheckbox = mcpExtracts.find(e => e.sets.some(s => s.id === '1:2969'));
if (mcpCheckbox && !nodes.has('1:2969')) {
  const { figMcp } = makeMcpReader(mcpCheckbox);
  const CT = '1:2969', V = 'Checkbox with text';
  checkbox.gap = figMcp(CT, V, '', 'itemSpacing', 'Gap between box and text');
  checkbox['text-gap'] = figMcp(CT, V, 'Wrapper', 'itemSpacing', 'Gap between label and description');
  checkbox.label = {
    'font-size': figMcp(CT, V, 'Wrapper>LabelWrapper>Label', 'fontSize', 'Label font size'),
    'line-height': figMcp(CT, V, 'Wrapper>LabelWrapper>Label', 'lineHeight', 'Label line height'),
    'font-weight': figMcp(CT, V, 'Wrapper>LabelWrapper>Label', 'fontWeight', 'Label font weight'),
    color: figMcp(CT, V, 'Wrapper>LabelWrapper>Label', 'fill', 'Label colour'),
    'padding-y': figMcp(CT, V, 'Wrapper>LabelWrapper', 'paddingTop', 'Space above and below the label, so its 20px line centres on the 24px box'),
    'color-disabled': { $type: 'color', $value: null, status: 'not-found', source: { fileKey: mcpCheckbox.source?.fileKey ?? null, figmaNodeId: CT, figmaProperty: 'Label fills (disabled)', method: 'figma-mcp' }, description: 'Label colour when disabled — Figma has no disabled "Checkbox with text"' }
  };
  checkbox.description = {
    'font-size': figMcp(CT, V, 'Wrapper>Description', 'fontSize', 'Description font size'),
    'line-height': figMcp(CT, V, 'Wrapper>Description', 'lineHeight', 'Description line height'),
    'font-weight': figMcp(CT, V, 'Wrapper>Description', 'fontWeight', 'Description font weight'),
    color: figMcp(CT, V, 'Wrapper>Description', 'fill', 'Description colour')
  };
}

// ---------- InputField Inline / Password and _Validation from the Figma MCP ----------
const mcp = mcpExtracts.find(e => e.sets.some(s => s.id === '311:353'));
if (mcp) {
  const { mcpVariant, figMcp, figMcpDerived } = makeMcpReader(mcp);
  const IL = '311:353', PW = '311:434', VA = '313:191';
  const ilBase = 'Type=Default, Focus=False, Disabled=False';
  const ilHelpFocus = 'Type=Help, Focus=True, Disabled=False';

  // Inline label row sits inside the field; the bubble overlaps the top of the field.
  const msgNode = mcpVariant(IL, ilHelpFocus).layers['.>Message'];
  const msgY = Number(msgNode.abs.split(',')[1]);
  const msgH = Number(msgNode.wh.split('x')[1]);
  input.inline = {
    'label-font-size': figMcp(IL, ilBase, 'Input>Wrapper>Label', 'fontSize', 'Inline label font size (no text style in Figma)'),
    'label-line-height': figMcp(IL, ilBase, 'Input>Wrapper>Label', 'lineHeight', 'Inline label line height'),
    'label-font-weight': figMcp(IL, ilBase, 'Input>Wrapper>Label', 'fontWeight', 'Inline label font weight'),
    'label-color': figMcp(IL, ilBase, 'Input>Wrapper>Label', 'fill', 'Inline label colour'),
    'label-gap': figMcp(IL, ilBase, 'Input>Wrapper', 'itemSpacing', 'Gap between prefix, inline label and value'),
    'message-inset': figMcp(IL, ilHelpFocus, 'Message', 'x', 'Bubble inset from the left and right edges'),
    'message-overlap': figMcpDerived(IL, ilHelpFocus, 'dimension', msgY + msgH, `Message y (${msgY}) + height (${msgH})`, 'How far the bubble (incl. arrow) reaches down over the top of the field')
  };

  const pwBase = 'Type=Default, Focus=False, Disabled=False';
  input.password = {
    'toggle-size': figMcp(PW, pwBase, 'Input>Suffix', 'width', 'Show / hide password button size (Figma icon "Visibility")'),
    'toggle-color': figMcp(PW, pwBase, 'Input>Suffix>Glyph', 'fill', 'Show / hide password icon colour'),
    'toggle-focus-ring-color': decision('color', '{primitive.color.blue.normal}', 'Keyboard focus ring of the show / hide button; Figma has no focus design for it.'),
    'toggle-focus-ring-width': decision('dimension', '{semantic.focus.ring-width}', 'Focus ring width of the show / hide button (reuses the semantic ring width).'),
    'strength-gap': figMcp(PW, pwBase, '', 'itemSpacing', 'Gap between the field and the strength meter')
  };

  const level = (name, l) => {
    const v = mcpVariant(VA, `Level=${l}`);
    const bar = Number(v.layers['.>Bar'].wh.split('x')[0]), fill = Number(v.layers['.>Bar>Fill'].wh.split('x')[0]);
    return {
      color: figMcp(VA, `Level=${l}`, 'Bar>Fill', 'fill', `${l}: bar fill and text colour`),
      'fill-width': figMcpDerived(VA, `Level=${l}`, 'string', `${round((fill / bar) * 100)}%`, `Fill width ${fill} / bar width ${bar}`, `${l}: share of the bar that is filled`)
    };
  };
  input.strength = {
    gap: figMcp(VA, 'Level=Weak', '', 'itemSpacing', 'Gap between the bar and the level text'),
    'track-height': figMcp(VA, 'Level=Weak', 'Bar', 'height', 'Bar height'),
    'track-color': figMcp(VA, 'Level=Weak', 'Bar', 'fill', 'Empty part of the bar'),
    'track-radius': figMcp(VA, 'Level=Weak', 'Bar', 'radius', 'Bar corner radius'),
    'font-size': figMcp(VA, 'Level=Weak', 'Label', 'fontSize', 'Level text size'),
    'line-height': figMcp(VA, 'Level=Weak', 'Label', 'lineHeight', 'Level text line height'),
    'font-weight': figMcp(VA, 'Level=Weak', 'Label', 'fontWeight', 'Level text weight'),
    weak: level('weak', 'Weak'),
    medium: level('medium', 'Medium'),
    strong: level('strong', 'Strong')
  };

  // The Inline and Password fields must use the same field values as InputField; warn if not.
  for (const [set, name, layer] of [[IL, ilBase, 'Input'], [PW, pwBase, 'Input']]) {
    const n = mcpVariant(set, name).layers['.>' + layer];
    const same = /p12\/12\/12\/12 g8/.test(n.al) && n.r === 8 && n.wh.endsWith('x44');
    if (!same) console.warn(`warning: ${name} field in ${set} differs from InputField (${n.al}, r${n.r}, ${n.wh})`);
  }
}

doc.component = { button, input, checkbox };

// Keep only primitives that components or semantics actually use? No: every library value the
// components are bound to is listed, so the relationships are visible. Unused ones are reported.
const used = new Set(JSON.stringify({ s: doc.semantic, c: doc.component }).match(/\{primitive\.[a-z0-9.-]+\}/g) ?? []);
const unused = [];
(function walk(o, trail) {
  for (const [k, v] of Object.entries(o)) {
    if (v && typeof v === 'object' && '$type' in v) { const ref = `{primitive.${[...trail, k].join('.')}}`; if (!used.has(ref) && v.status === 'verified') unused.push(ref); }
    else if (v && typeof v === 'object') walk(v, [...trail, k]);
  }
})(doc.primitive, []);

const previous = fs.existsSync(tokensPath) ? JSON.parse(fs.readFileSync(tokensPath, 'utf8')) : null;
doc.meta = {
  name: 'orbit-tokens',
  namespace: 'orbit',
  version: '0.2.0',
  source: {
    fileKey: FILE_KEY,
    fileName: previous?.meta?.source?.fileName ?? 'Orbit Design System (Components) (Community)',
    structureExtractedAt: previous?.meta?.source?.structureExtractedAt ?? null,
    valuesExtractedAt: exportsData.map(e => e.exportInfo?.exportedAt).filter(Boolean).sort().pop() ?? null,
    exports: inputs.map(f => path.basename(f)),
    fileVersionId: null
  },
  statusLegend: previous?.meta?.statusLegend,
  notes: [
    'Primitives are the Figma LIBRARY variables and text styles the components are bound to (the file has no local variables or styles).',
    'Component tokens alias a primitive wherever Figma binds the property to a library variable or text style; otherwise they hold the raw Figma value.',
    'Generated by tokens/scripts/apply-figma-values.mjs from the exports listed above. Re-run it after a new export; do not hand-edit values that come from Figma.'
  ]
};

fs.writeFileSync(tokensPath, JSON.stringify(doc, null, 2) + '\n');

// ---------- report ----------
const counts = {};
(function walk(o, tier) {
  for (const [k, v] of Object.entries(o)) {
    if (v && typeof v === 'object' && '$type' in v) { counts[tier] ??= {}; counts[tier][v.status] = (counts[tier][v.status] ?? 0) + 1; }
    else if (v && typeof v === 'object') walk(v, tier);
  }
})({ primitive: doc.primitive }, 'primitive');
for (const tier of ['semantic', 'component']) (function walk(o) {
  for (const v of Object.values(o)) {
    if (v && typeof v === 'object' && '$type' in v) { counts[tier] ??= {}; counts[tier][v.status] = (counts[tier][v.status] ?? 0) + 1; }
    else if (v && typeof v === 'object') walk(v);
  }
})(doc[tier]);
console.log('Wrote tokens/tokens.json');
for (const [tier, c] of Object.entries(counts)) console.log(`  ${tier.padEnd(9)} ${Object.entries(c).map(([s, n]) => `${s} ${n}`).join(', ')}`);
if (unused.length) console.log(`  primitives not referenced by any component token: ${unused.join(', ')}`);
