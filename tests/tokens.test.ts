import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { collectTokens, validateTokens, renderCss, renderTs } from '../tokens/scripts/build-tokens.mjs';

const root = path.resolve(__dirname, '..');
const doc = JSON.parse(fs.readFileSync(path.join(root, 'tokens', 'tokens.json'), 'utf8'));
const clone = () => JSON.parse(JSON.stringify(doc));

describe('Orbit token registry', () => {
  it('passes validation', () => {
    const { errors } = validateTokens(doc);
    expect(errors).toEqual([]);
  });

  it('uses only the orbit namespace and kebab-case names', () => {
    for (const t of collectTokens(doc)) {
      expect(t.cssVar).toMatch(/^--orbit-[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    expect(JSON.stringify(doc)).not.toMatch(/airtable/i);
  });

  it('generated tokens.css and tokens.ts are up to date', () => {
    expect(fs.readFileSync(path.join(root, 'tokens/src/tokens.css'), 'utf8')).toBe(renderCss(doc));
    expect(fs.readFileSync(path.join(root, 'tokens/src/tokens.ts'), 'utf8')).toBe(renderTs(doc));
  });

  it('exports only verified and decision tokens to CSS', () => {
    const css = renderCss(doc);
    for (const t of collectTokens(doc)) {
      const exported = css.includes(`${t.cssVar}:`);
      expect(exported).toBe(t.status === 'verified' || t.status === 'decision');
    }
  });

  it('rejects duplicate CSS names', () => {
    const d = clone();
    d.component.button['primary-background'] = { $type: 'color', $value: null, status: 'unverified' };
    expect(validateTokens(d).errors.some((e: string) => e.includes('duplicate CSS variable'))).toBe(true);
  });

  it('rejects alias cycles and missing aliases', () => {
    const d = clone();
    d.semantic.test = {
      a: { $type: 'color', $value: '{semantic.test.b}', status: 'decision' },
      b: { $type: 'color', $value: '{semantic.test.a}', status: 'decision' },
      c: { $type: 'color', $value: '{semantic.test.missing}', status: 'decision' }
    };
    const { errors } = validateTokens(d);
    expect(errors.some((e: string) => e.startsWith('alias cycle'))).toBe(true);
    expect(errors.some((e: string) => e.includes('does not exist'))).toBe(true);
  });

  it('rejects verified tokens without a value or Figma source', () => {
    const d = clone();
    d.component.checkbox.gap.status = 'verified';
    const { errors } = validateTokens(d);
    expect(errors.some((e: string) => e.includes('verified token has no value'))).toBe(true);
    d.component.checkbox.gap.$value = 4;
    d.component.checkbox.gap.source = null;
    expect(validateTokens(d).errors.some((e: string) => e.includes('source.figmaNodeId'))).toBe(true);
  });

  it('rejects a verified token that aliases an unverified one', () => {
    const d = clone();
    // component.checkbox.gap is still unverified ("Checkbox with text" not exported)
    d.component.button.test = { $type: 'dimension', $value: '{component.checkbox.gap}', status: 'verified', source: { figmaNodeId: '1:1' } };
    expect(validateTokens(d).errors.some((e: string) => e.includes('aliases unverified'))).toBe(true);
  });

  it('component tokens alias the Figma library primitives they are bound to', () => {
    const tokens = collectTokens(doc);
    const byRef = new Map(tokens.map(t => [t.ref, t]));
    const primary = byRef.get('component.button.primary.background')!;
    expect(primary.value).toBe('{primitive.color.product.normal}');
    expect(byRef.get('primitive.color.product.normal')!.status).toBe('verified');
    // every verified primitive records the Figma library variable or style it came from
    for (const t of tokens.filter(t => t.tier === 'primitive' && t.status === 'verified')) {
      expect(t.source?.figmaVariableId ?? t.source?.figmaStyleId ?? t.source?.figmaNodeId).toBeTruthy();
    }
  });

  it('resolves aliases to var() references in CSS', () => {
    const css = renderCss(doc);
    expect(css).toContain('--orbit-space-300: 12px;');
    expect(css).toContain('--orbit-button-normal-padding: var(--orbit-space-300);');
    expect(css).toContain('--orbit-button-primary-background: var(--orbit-color-product-normal);');
  });
});
