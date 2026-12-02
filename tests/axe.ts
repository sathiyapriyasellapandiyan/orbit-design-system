import axe from 'axe-core';

/**
 * Run axe-core on a rendered container and return serious / critical violations.
 * jsdom cannot compute colours, so colour-contrast is checked in Storybook (addon-a11y), not here.
 */
export async function seriousViolations(container: Element) {
  const result = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } }
  });
  return result.violations
    .filter(v => v.impact === 'serious' || v.impact === 'critical')
    .map(v => `${v.id}: ${v.help}`);
}
