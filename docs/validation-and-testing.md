# Validation and testing

Run everything with one command:

```powershell
pnpm check
```

It runs, in order:

| Step | Command | What it proves |
|---|---|---|
| Token freshness | `pnpm tokens:check` | `tokens.json` is valid, and `tokens.css` / `tokens.ts` match it |
| Type check | `pnpm typecheck` | Components, stories, tests and the tokens package compile under strict TypeScript |
| Unit tests | `pnpm test` | Vitest + Testing Library + axe-core (75 tests) |
| Project rules | `pnpm validate` | Orbit-only namespace; CSS uses only defined tokens; no raw values; token registry rules |

## Test coverage

| Area | Button | Input | Checkbox |
|---|---|---|---|
| Rendering and semantic element | ✓ | ✓ | ✓ |
| Every Figma option (variants, sizes, types, states) | ✓ | ✓ | ✓ |
| User interaction (click, keyboard, typing) | ✓ | ✓ | ✓ |
| Disabled behaviour | ✓ (native) | ✓ | ✓ |
| Accessible name and description | ✓ | ✓ | ✓ |
| Ref forwarding and prop pass-through | ✓ | ✓ | ✓ |
| axe-core: no serious or critical issues | ✓ | ✓ | ✓ |
| Token application: CSS uses only tokens from `tokens.json`, every Type × State slot used | ✓ | ✓ | ✓ |

Token registry tests (`tests/tokens.test.ts`) check: validation passes, Orbit-only names, generated files are up to date, only verified and decision tokens reach CSS, and duplicates, alias cycles, missing aliases, unsourced verified tokens and verified → unverified aliases are all rejected.

## Results (2026-12-02)

| Check | Result |
|---|---|
| `tokens:check` | Passed: 198 → 227 tokens (208 verified, 7 decisions, 10 unverified, 2 not found), generated files up to date |
| `typecheck` | Passed (root and tokens package) |
| `test` | Passed: 5 files, 75 tests |
| `validate` | Passed: 30 code files, 3 stylesheets, 157 token references |
| Lockfile | In sync (`pnpm install --frozen-lockfile --offline`) |
| Imports | 29 source files scanned: no broken relative imports, no undeclared packages, no unused dependencies |
| Leftovers | No logs, temp, backup, env or key files; no TODO / debugger; `console.log` only in CLI scripts (intended output) |
| `build-storybook` | Passed (Vite reports large chunks from Storybook's own addons; not an error) |
| Storybook in browser | Stories render; no console errors; full Figma comparison in [figma-comparison-report.md](figma-comparison-report.md) |

### Figma comparison (computed styles in Storybook vs. exported Figma values)

| Component | Checked | Result |
|---|---|---|
| Button, 6 types | background, text colour, height, padding, radius, font size / line height / weight | All match (e.g. Primary `#008F7B` / white, 44px, 12px, 8px, 15/20/500) |
| Button, 3 sizes | height 32 / 44 / 56, padding 8 / 12 / 16, radius 8 / 8 / 12, label spacer 4 / 4 / 8, type 13/16 · 15/20 · 16/24 | All match |
| Input, 4 states | field 44px, border colour per state, disabled background, placeholder Ink Light, label 15/20/500, value 16/20/450 | All match. The first pass was 45px (CSS border); fixed with an inset border |
| Input bubble (Help, focused) | 36px body, padding 8/12, Blue Normal, white 15/20/450, arrow 8×4 inset 8, flush with the label row | All match |
| Checkbox, 9 states | screenshot against the exported values | Matches (box, fills, borders, rings, icons) |

The rendered text uses the fallback font, not Circular20 (not licensed), so glyph shapes and text widths differ slightly from Figma.

### Contrast (calculated from the Figma values)
| Pair | Ratio | WCAG |
|---|---|---|
| White on Product Normal (Primary) | 4.03:1 | Below 4.5:1 for text: Storybook addon-a11y will report this |
| Cloud Dark border on White | 1.72:1 | Below 3:1 for component boundaries |
| Focus / error rings | 1.12 / 1.17:1 | Below 3:1 |
| Other text pairs | 5.06–14.44:1 | Pass |

## Not yet possible

| Check | Blocker |
|---|---|
| Pixel-level visual regression | Needs Figma renders of the variants (MCP `get_screenshot`, limited by plan) and baseline images |
| Checkbox label / description | "Checkbox with text" not exported |
| Storybook test runner in CI | Not set up in this phase (needs a CI environment). |
