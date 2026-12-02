import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');

/** All --orbit-* custom properties referenced via var() in a component stylesheet. */
export function orbitVarsUsedIn(cssRelativePath: string): string[] {
  const css = fs.readFileSync(path.join(ROOT, cssRelativePath), 'utf8');
  return [...new Set([...css.matchAll(/var\(\s*(--orbit-[a-z0-9-]+)/g)].map(m => m[1]))];
}

/** All CSS variable names defined as token slots in tokens/tokens.json. */
export function tokenCssVars(): Set<string> {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens', 'tokens.json'), 'utf8'));
  const out = new Set<string>();
  for (const tier of ['primitive', 'semantic', 'component']) {
    (function walk(node: Record<string, unknown>, trail: string[]) {
      for (const [k, v] of Object.entries(node ?? {})) {
        if (!v || typeof v !== 'object') continue;
        if ('$type' in (v as object)) out.add(`--orbit-${[...trail, k].join('-')}`);
        else walk(v as Record<string, unknown>, [...trail, k]);
      }
    })(doc[tier], []);
  }
  return out;
}
