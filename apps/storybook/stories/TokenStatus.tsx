import { orbitTokenList } from '@orbit-ds/tokens';

/** Banner shown in every component story: how many of the component's tokens come from Figma. */
export function TokenStatus({ prefix }: { prefix: string }) {
  const tokens = orbitTokenList.filter(t => t.name.startsWith(prefix));
  const count = (s: string) => tokens.filter(t => t.status === s).length;
  const verified = count('verified');
  const decisions = count('decision');
  const pending = count('unverified');
  const notFound = count('not-found');
  const parts = [`${verified} verified from Figma`];
  if (decisions) parts.push(`${decisions} implementation decision${decisions > 1 ? 's' : ''}`);
  if (notFound) parts.push(`${notFound} not present in Figma`);
  if (pending) parts.push(`${pending} still pending (not applied)`);
  return (
    <p
      role="note"
      style={{
        margin: '0 0 16px',
        padding: '8px 12px',
        border: '1px dashed currentColor',
        fontFamily: 'system-ui, sans-serif',
        fontSize: 13
      }}
    >
      Design tokens: {parts.join(' · ')}.
    </p>
  );
}
