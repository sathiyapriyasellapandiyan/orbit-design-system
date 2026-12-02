# Contributing

Thank you for helping. This project's rule of thumb: **Figma is the source of truth, and nothing is claimed without evidence.**

## Before you start

```powershell
pnpm install
```
```powershell
pnpm check
```

`pnpm check` must pass before **and** after your change. It runs the token check, the TypeScript check, all unit tests and the project validation.

> **Windows tip:** run pnpm from a normal PowerShell window or the VS Code terminal. Some embedded app terminals don't see globally installed tools.

---

## Adding a new component

Follow the same pattern as Button, Input and Checkbox. Use one pull request per component.

1. **Inspect Figma first.**
   - Find the component set and record its node ID, properties and variants in `analysis/` (as in `analysis/04-form-controls-and-buttons.md`).
   - Label every statement **VERIFIED**, **UNVERIFIED**, **NOT FOUND** or **DECISION**.
2. **Export the data (read-only).**
   - Duplicate the Figma file, select the component set, and run the *Design Data Exporter (read-only)* plugin.
   - Or use the Figma MCP server.
3. **Map the tokens.**
   - In `tokens/scripts/apply-figma-values.mjs`, add one entry per value under `component.<name>`, pointing at the exact Figma variant, layer and property with `fig(…)`.
   - Use `decision(…)` only for values Figma doesn't define, and explain why in the description.
4. **Generate the tokens.**
   ```powershell
   pnpm tokens:apply <export files…>
   ```
   ```powershell
   pnpm tokens:build
   ```
5. **Build the component** in `src/components/<Name>/`:
   ```
   <Name>.tsx        component, exported prop types and option lists
   <Name>.css        styles: var(--orbit-…) tokens only
   <Name>.test.tsx   tests (see below)
   index.ts          public exports
   ```
   Export it from `src/index.ts`.
6. **Add a story:** `apps/storybook/stories/<Name>.stories.tsx`, with Default, every variant / size / state, a usage example, accessibility notes, and the `TokenStatus` banner.
7. **Compare with Figma** in Storybook. Measure the rendered styles against the export values, and record the results in `docs/figma-comparison-report.md`.
8. **Update the docs:** `COMPONENTS.md`, `mapping/figma-to-code.json`, `docs/change-log.md`, and `docs/decisions-and-open-questions.md` for any new decision.

---

## Token rules

| Rule | Why |
|---|---|
| **Never edit `tokens/src/tokens.css` or `tokens.ts`.** Change `tokens.json` (through `tokens:apply`), then run `pnpm tokens:build` | They're generated; `pnpm tokens:check` fails if they drift |
| Component CSS uses **only** `var(--orbit-…)` tokens that exist in `tokens.json` | Checked by `pnpm validate` and the token tests |
| **No raw values** (hex colours, `px` / `rem` lengths) in component CSS. The rare exception must be on a line marked `DECISION` with a reason | Keeps every value traceable |
| A `verified` token must record its Figma source (`source.figmaNodeId`) | Traceability |
| If Figma binds a property to a library variable, the component token must **alias** the primitive (`{primitive.…}`), not copy its value | Preserves design relationships |
| Don't promote a one-off measurement to a primitive or semantic token. Primitives come only from Figma library variables and styles | Avoids inventing a palette |
| Names: lowercase kebab-case, `--orbit-` prefix; private routing variables start with `--_` and hold only `var(--orbit-…)` | Isolation from other design systems |
| Statuses: `verified`, `unverified`, `not-found`, `decision`. Only `verified` and `decision` reach CSS | Honest output |

## Coding standards

- **TypeScript strict mode**; no `any` in public props.
- **Props follow Figma properties.** Rename only when a Figma name clashes with HTML (e.g. `Type` → `variant`), and document the rename.
- **Native elements first:** `<button>`, `<input>`, `<label>`. Extend the matching HTML attribute types, forward refs, pass through unknown props.
- **Interaction states are real browser states** (`:hover`, `:active`, `:focus-visible`), not props.
- Icon slots are `ReactNode` props, rendered with `aria-hidden="true"`.
- **No new runtime dependencies** without discussion; the library depends only on React.
- CSS class names: BEM with the `orbit-` prefix (`.orbit-button--primary`, `.orbit-button__icon`).

## Testing standards

Every component's `*.test.tsx` covers:

| Area | Example |
|---|---|
| Rendering | Correct native element and default classes |
| Every Figma option | Each variant, size and state |
| Interaction | `userEvent` click, keyboard (Enter / Space / Tab / Escape), typing |
| Disabled | Not operable, not focusable |
| Accessibility | Accessible name and description, `aria-invalid`, no serious axe violations (`tests/axe.ts`) |
| Refs and attributes | Ref points at the native element; extra props pass through |
| Token usage | The stylesheet uses only tokens defined in `tokens.json` (`tests/cssTokens.ts`) |

jsdom can't measure layout or colour, so **sizes, spacing and colours are verified in Storybook** against the Figma export. Write down what you measured.

## Commit and pull request checklist

- [ ] `pnpm check` passes
- [ ] Storybook builds (`pnpm build-storybook`) and the new stories render
- [ ] Figma comparison recorded (MATCH / MISMATCH / NOT VERIFIED)
- [ ] Docs updated (`COMPONENTS.md`, change log, decisions)
- [ ] No secrets, `.env` files, personal data or large generated files in the commit
