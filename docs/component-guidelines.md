# Component guidelines

Rules every Orbit component follows. Button, Input and Checkbox are the reference implementations.

## Folder layout

```
src/components/<Name>/
├── <Name>.tsx        component + exported prop types and option lists
├── <Name>.css        styles — var(--orbit-…) tokens only
├── <Name>.test.tsx   behaviour, accessibility and token tests
└── index.ts          public exports
```
Add the component to `src/index.ts`, and its story to `apps/storybook/stories/<Name>.stories.tsx`.

## API rules

1. **Props follow Figma properties.** Option lists are exported constants (e.g. `BUTTON_SIZES`), so stories and tests use the same source. Don't add options that Figma doesn't have.
2. **Renaming is allowed only when Figma's name clashes with HTML** (Button `Type` → `variant`). Record it as a DECISION in the mapping doc.
3. **Figma interaction states are real browser states** (`:hover`, `:active`, `:focus-visible`), not props.
4. **Extend native elements:** props extend the matching HTML attributes, refs are forwarded, and unknown props pass through.
5. **Icon slots are `ReactNode` props**, matching Figma instance swaps, and are rendered `aria-hidden`.
6. **No runtime dependencies** besides React.

## Styling rules

1. Every visual value is a `var(--orbit-…)` token defined in `tokens/tokens.json` (enforced by `pnpm validate` and the token tests).
2. No hex, rgb or px values, unless the line is marked `DECISION` (currently only accessible focus-outline fallbacks).
3. Private routing variables use the `--_` prefix and hold only `var(--orbit-…)` references.
4. Class names are BEM with the `orbit-` prefix: `.orbit-button`, `.orbit-button--primary`, `.orbit-button__icon`.

## Accessibility checklist

- [ ] Semantic native element (`button`, `input`, `label`).
- [ ] Accessible name: visible label, or a required `aria-label` with a development warning when it's missing.
- [ ] Help and error text linked with `aria-describedby`; invalid state sets `aria-invalid`.
- [ ] Keyboard operable, with a visible focus indicator.
- [ ] Disabled controls are not operable.
- [ ] axe-core finds no serious or critical issues (unit test), and Storybook addon-a11y passes, including colour contrast once colours are verified.

## Adding the next component (e.g. Radio)

1. Inspect its Figma set; record properties and variants in `analysis/` (VERIFIED / UNVERIFIED / NOT FOUND).
2. Add token slots under `component.<name>` in `tokens/tokens.json`, with `source.figmaNodeId` for each.
3. Extract and verify values ([analysis/05](../analysis/05-pipeline-and-token-isolation.md#7-extraction-workflow)).
4. Build the component, tests and story by following this guide.
5. Update `mapping/figma-to-code.json` and `docs/change-log.md`.
