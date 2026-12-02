/** Log an accessibility / usage warning in development only. */
export function devWarning(condition: boolean, message: string): void {
  const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV;
  if (condition && env !== 'production') {
    console.warn(`[Orbit] ${message}`);
  }
}
