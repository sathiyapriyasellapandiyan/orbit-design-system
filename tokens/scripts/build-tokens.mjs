#!/usr/bin/env node
// Orbit token build: tokens.json  ->  src/tokens.css + src/tokens.ts
//
//   node scripts/build-tokens.mjs           validate and write outputs
//   node scripts/build-tokens.mjs --check   validate and fail if outputs are stale
//
// tokens.json is the single source of truth. Never edit tokens.css or tokens.ts by hand.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const NAMESPACE = 'orbit';
export const TIERS = ['primitive', 'semantic', 'component'];
export const STATUSES = ['verified', 'unverified', 'not-found', 'decision'];
export const TYPES = ['color', 'dimension', 'fontFamily', 'fontWeight', 'number', 'shadow', 'duration', 'string'];
const ALIAS = /^\{([a-z0-9.-]+)\}$/;
const SEGMENT = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Flatten tokens.json into a list of leaf tokens with tier, path, css name. */
export function collectTokens(doc) {
  const out = [];
  for (const tier of TIERS) {
    const root = doc[tier] ?? {};
    (function walk(node, trail) {
      for (const [key, value] of Object.entries(node)) {
        if (!value || typeof value !== 'object') continue;
        const next = [...trail, key];
        if ('$type' in value) {
          out.push({
            tier,
            path: next.join('.'),
            ref: [tier, ...next].join('.'),
            segments: next,
            cssVar: `--${NAMESPACE}-${next.join('-')}`,
            type: value.$type,
            value: value.$value,
            status: value.status,
            source: value.source ?? null,
            description: value.description ?? ''
          });
        } else {
          walk(value, next);
        }
      }
    })(root, []);
  }
  return out;
}

/** Validate the token list. Returns { errors, warnings }. */
export function validateTokens(doc) {
  const errors = [];
  const warnings = [];
  if (doc?.meta?.namespace !== NAMESPACE) errors.push(`meta.namespace must be "${NAMESPACE}"`);
  const tokens = collectTokens(doc);
  const byRef = new Map(tokens.map(t => [t.ref, t]));
  const seenCss = new Map();
  const tierRank = { primitive: 0, semantic: 1, component: 2 };

  for (const t of tokens) {
    for (const s of t.segments) if (!SEGMENT.test(s)) errors.push(`${t.ref}: segment "${s}" must be lowercase kebab-case`);
    if (seenCss.has(t.cssVar)) errors.push(`${t.ref}: duplicate CSS variable ${t.cssVar} (also ${seenCss.get(t.cssVar)})`);
    seenCss.set(t.cssVar, t.ref);
    if (!STATUSES.includes(t.status)) errors.push(`${t.ref}: unknown status "${t.status}"`);
    if (!TYPES.includes(t.type)) errors.push(`${t.ref}: unknown $type "${t.type}"`);
    if (t.status === 'verified') {
      if (t.value === null || t.value === undefined || t.value === '') errors.push(`${t.ref}: verified token has no value`);
      if (!t.source?.figmaNodeId) errors.push(`${t.ref}: verified token must record source.figmaNodeId`);
    }
    if (t.status === 'not-found' && t.value !== null && t.value !== undefined) {
      errors.push(`${t.ref}: not-found token must have $value null`);
    }
    if (t.status === 'decision' && (t.value === null || t.value === undefined)) errors.push(`${t.ref}: decision token needs a value`);
    if (typeof t.value === 'string' && /var\(\s*--(?!orbit-)/.test(t.value)) errors.push(`${t.ref}: value references a non-Orbit CSS variable`);

    const m = typeof t.value === 'string' ? t.value.match(ALIAS) : null;
    if (m) {
      const target = byRef.get(m[1]);
      if (!target) { errors.push(`${t.ref}: alias {${m[1]}} does not exist`); continue; }
      if (t.tier === 'primitive') errors.push(`${t.ref}: primitive tokens may not be aliases`);
      if (tierRank[target.tier] > tierRank[t.tier]) errors.push(`${t.ref}: may not alias a higher tier (${target.ref})`);
      if (target.type !== t.type) errors.push(`${t.ref}: type ${t.type} aliases ${target.ref} of type ${target.type}`);
      if (t.status === 'verified' && target.status !== 'verified') errors.push(`${t.ref}: verified token aliases ${target.status} token ${target.ref}`);
    }
  }

  // Cycle detection over aliases
  const state = new Map();
  const visit = (ref, stack) => {
    if (state.get(ref) === 'done') return;
    if (state.get(ref) === 'active') { errors.push(`alias cycle: ${[...stack, ref].join(' -> ')}`); return; }
    state.set(ref, 'active');
    const t = byRef.get(ref);
    const m = t && typeof t.value === 'string' ? t.value.match(ALIAS) : null;
    if (m && byRef.has(m[1])) visit(m[1], [...stack, ref]);
    state.set(ref, 'done');
  };
  for (const t of tokens) visit(t.ref, []);

  const counts = Object.fromEntries(STATUSES.map(s => [s, tokens.filter(t => t.status === s).length]));
  if (counts.verified === 0) warnings.push('No verified tokens yet: tokens.css exports no confirmed design values.');
  return { errors, warnings, counts, total: tokens.length };
}

function cssValue(t, byRef) {
  const m = typeof t.value === 'string' ? t.value.match(ALIAS) : null;
  if (m) return `var(${byRef.get(m[1]).cssVar})`;
  if (typeof t.value === 'number') return t.type === 'dimension' ? `${t.value}px` : String(t.value);
  return String(t.value);
}

/** Produce the text of tokens.css */
export function renderCss(doc) {
  const tokens = collectTokens(doc);
  const byRef = new Map(tokens.map(t => [t.ref, t]));
  const verified = tokens.filter(t => t.status === 'verified');
  const decisions = tokens.filter(t => t.status === 'decision');
  const pending = tokens.filter(t => t.status === 'unverified' || t.status === 'not-found');
  const line = t => `  ${t.cssVar}: ${cssValue(t, byRef)};${t.source?.figmaNodeId ? ` /* figma ${t.source.figmaNodeId} */` : ''}`;
  const lines = [
    '/* ------------------------------------------------------------------',
    ' * Orbit design tokens — GENERATED by tokens/scripts/build-tokens.mjs',
    ' * Source of truth: tokens/tokens.json. Do not edit this file by hand.',
    ` * Figma file: ${doc.meta.source.fileKey}`,
    ` * Verified: ${verified.length}  Decisions: ${decisions.length}  Pending (unverified / not found, not exported): ${pending.length}`,
    ' * ------------------------------------------------------------------ */',
    '',
    '/* VERIFIED — values read directly from Figma */',
    ':root {',
    ...verified.map(line),
    '}'
  ];
  if (decisions.length) {
    lines.push('', '/* DECISION — implementation choices, NOT Figma facts */', ':root {', ...decisions.map(line), '}');
  }
  return lines.join('\n') + '\n';
}

/** Produce the text of tokens.ts */
export function renderTs(doc) {
  const tokens = collectTokens(doc);
  const rows = tokens.map(t => ({
    name: t.ref,
    cssVar: t.cssVar,
    tier: t.tier,
    type: t.type,
    value: t.value ?? null,
    status: t.status,
    figmaNodeId: t.source?.figmaNodeId ?? null
  }));
  return `// GENERATED by tokens/scripts/build-tokens.mjs from tokens/tokens.json — do not edit by hand.

export type OrbitTokenStatus = 'verified' | 'unverified' | 'not-found' | 'decision';
export type OrbitTokenTier = 'primitive' | 'semantic' | 'component';

export interface OrbitToken {
  /** Dotted reference, e.g. "component.button.primary.background" */
  readonly name: string;
  /** CSS custom property, e.g. "--orbit-button-primary-background" */
  readonly cssVar: string;
  readonly tier: OrbitTokenTier;
  readonly type: string;
  /** Raw value, alias ("{tier.path}") or null while unverified / not found */
  readonly value: string | number | null;
  readonly status: OrbitTokenStatus;
  readonly figmaNodeId: string | null;
}

export const orbitTokenNames = ${JSON.stringify(rows.map(r => r.name), null, 2)} as const;

export type OrbitTokenName = (typeof orbitTokenNames)[number];

export const orbitTokenList: readonly OrbitToken[] = ${JSON.stringify(rows, null, 2)};

export const orbitTokens: Readonly<Record<OrbitTokenName, OrbitToken>> = Object.fromEntries(
  orbitTokenList.map(t => [t.name, t])
) as Record<OrbitTokenName, OrbitToken>;

/** CSS var() reference for a token, e.g. orbitVar('component.button.radius') -> 'var(--orbit-button-radius)' */
export function orbitVar(name: OrbitTokenName): string {
  return \`var(\${orbitTokens[name].cssVar})\`;
}

/** Only tokens whose value was read directly from Figma. */
export const verifiedTokens: readonly OrbitToken[] = orbitTokenList.filter(t => t.status === 'verified');

export const tokenSource = ${JSON.stringify(doc.meta.source, null, 2)} as const;
`;
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const doc = JSON.parse(fs.readFileSync(path.join(root, 'tokens.json'), 'utf8'));
  const { errors, warnings, counts, total } = validateTokens(doc);
  for (const w of warnings) console.warn('warning:', w);
  if (errors.length) {
    for (const e of errors) console.error('error:', e);
    console.error(`\n${errors.length} token error(s). Nothing written.`);
    process.exit(1);
  }
  const outputs = {
    [path.join(root, 'src', 'tokens.css')]: renderCss(doc),
    [path.join(root, 'src', 'tokens.ts')]: renderTs(doc)
  };
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const [file, text] of Object.entries(outputs)) {
    const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (check) {
      if (current !== text) { console.error(`stale: ${path.relative(root, file)} — run "pnpm tokens:build"`); stale++; }
    } else {
      fs.writeFileSync(file, text);
    }
  }
  console.log(`tokens: ${total} total — verified ${counts.verified}, decision ${counts.decision}, unverified ${counts.unverified}, not-found ${counts['not-found']}`);
  if (stale) process.exit(1);
  console.log(check ? 'generated files are up to date' : 'wrote src/tokens.css and src/tokens.ts');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
