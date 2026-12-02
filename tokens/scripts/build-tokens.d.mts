// Type declarations for build-tokens.mjs (used by tests).
export interface CollectedToken {
  tier: 'primitive' | 'semantic' | 'component';
  path: string;
  ref: string;
  segments: string[];
  cssVar: string;
  type: string;
  value: string | number | null;
  status: 'verified' | 'unverified' | 'not-found' | 'decision';
  source: Record<string, unknown> | null;
  description: string;
}
export const NAMESPACE: string;
export function collectTokens(doc: unknown): CollectedToken[];
export function validateTokens(doc: unknown): { errors: string[]; warnings: string[]; counts: Record<string, number>; total: number };
export function renderCss(doc: unknown): string;
export function renderTs(doc: unknown): string;
