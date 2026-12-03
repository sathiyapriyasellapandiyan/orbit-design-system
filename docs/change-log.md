# Change log

## 0.3.1 — 2026-12-04 · Checkbox label and description from Figma

### Added
- **Checkbox text tokens from the Figma MCP:** saved reading of "Checkbox with text" (`1:2969`) in `analysis/raw/figma-mcp-checkbox-with-text-2026-12-04.json`; `tokens:apply` now reads any number of MCP readings.
- New library primitive **Text/Small/Regular** (13/16, weight 450). New tokens `checkbox.label.padding-y` (2) and `checkbox.description.font-weight`.
- Checkbox label: 15/20 Medium (Text/Normal/Medium), Ink Dark, 2px padding above and below so it centres on the 24px box. Description: 13/16 (Text/Small/Regular), Ink Normal. Box ↔ text gap 8 (Space 200); label ↔ description gap 0.
- `checkbox.label.color-disabled` is **not found** (Figma has no disabled "Checkbox with text"); the label keeps Ink Dark when disabled (DECISION D29).
- Tokens: 232 total: 222 verified · 7 decisions · 0 unverified · 3 not found. Tests: 75.

### Verified (measured in Storybook against the Figma reading)
- With description: 40px high, gap 8, label 24px high (2 / 2 padding, 20px line), description at 24px, 16px high; font sizes, weights and colours match.

## 0.3.0 — 2026-12-04 · Input inline label and InputPassword

### Added
- **Input `labelPosition="inline"`** (Figma InputField Inline `311:353`): label inside the field (16/20 Medium, Ink Normal), 12px before the value; help / error icon; the bubble is inset 8px and overlaps the field's top 12px; no prefix with help / error, as in Figma.
- **Input `endAction`:** interactive control at the end of the field.
- **InputPassword** (Figma InputField Password `311:434` + _Validation `313:191`): built on Input; show / hide button (Figma "Visibility", 20px, Ink Dark); optional strength meter (Weak 22% Red, Medium 53% Orange, Strong 100% Green).
- **Tokens from the Figma MCP:** saved reading `analysis/raw/figma-mcp-inputfield-variants-2026-12-04.json`; `tokens:apply` reads it. New library primitives Ink Normal, Orange Normal, Green Normal, Radius Full; 29 new tokens (27 verified, 2 decisions). Total 227 (208 verified).
- Stories: Inline, InlineAllStates, InputPassword (Default, WithStrength, StrengthLevels, Visible, LiveStrengthExample, AllStates). 16 new tests (75 total).

### Verified (measured in Storybook against the Figma reading)
- Inline: 9/9 variants match (44px, label inside, gaps, icons, borders, bubble position and close button).
- Password: 9/9 variants match (343 × 88, eye 20px at 12px from the edge, meter position and size); strength levels match; eye glyph bounds match; no accessibility issues in 5 new stories.

## 0.2.4 — 2026-12-03 · Checkbox visual accuracy

### Fixed (measured in Storybook against the Figma export)
- **Minus glyph** is now Figma's exact 8.26 × 1.2 bar at 3.87, 7.40 (was a 10 × 2 line).
- **Check glyph** now fills Figma's exact bounds, 9.31 × 7.89 at 3.26, 4.06 (was 11 × 9). Its shape is a lookalike; the vector wasn't exported.

### Added
- Checkbox **"All States" story**: all 12 Figma variants (State × Selected), boxes only, like the Figma set, with the Focus row shown via `storybook-addon-pseudo-states`.

### Verified
- 12/12 variants match (fill, border, ring, icon colour, icon geometry). No accessibility issues in 7 Checkbox stories. Tests: 59 (1 new).
- Still pending: label / description text styles ("Checkbox with text" `1:2969` not exported).

## 0.2.3 — 2026-12-03 · Input visual accuracy

### Fixed (each measured in Storybook against the Figma export)
- **Long labels** now stay on one line with "…" (Figma text truncation: ending). They used to wrap onto 2 lines.
- **Error bubble** has no close button, as in Figma (`311:312`); only the Help bubble (`311:296`) has one. Escape still hides either bubble.
- **Prefix / suffix icon colour** is now a verified token, `#252A31`, read from Figma's hidden Placeholder glyph. It used to render black because the token was empty.
- **Info, Alert and Close icons** redrawn to Figma's exact glyph bounds (13.33 in 16; 9.87 in 20). Shapes are still lookalikes.

### Added
- Input **"All States" story**: all 9 Figma variants (Type × Focus / Disabled) side by side at Figma's 343px width, with focus shown via `storybook-addon-pseudo-states`.
- **LongLabel** story; prefix / suffix stories use Figma's "Placeholder" icon. Input stories are 343px wide, like Figma.

### Verified
- 9/9 variants match: border, background, 44px height, 343px width, bubble only on focus, close button on Help only. No accessibility issues in 5 Input stories.
- Tokens: 181 verified (was 180), 10 unverified. Tests: 58 (2 new).

## 0.2.2 — 2026-12-03 · Button Storybook accuracy

### Added
- **Button "All States" story:** every Type × State (None / Hover / Active, plus Focus and Disabled marked as implementation decisions) side by side, with and without icons, like the Figma component set. Uses `storybook-addon-pseudo-states` 10.6.9 (dev only, by the Storybook team, MIT) to show `:hover`, `:active` and `:focus-visible` without a mouse.
- **Figma-like demo icons** in the Button stories: "Placeholder" (rounded square, radius 3, text colour at 20%) and a "Chevron forward" lookalike drawn to the exact Figma glyph bounds. The real Orbit vector path wasn't exported.

### Verified
- Re-measured 39 Button renders against the Figma export, plus all 60 buttons in the new grid: every design value matches. Icon colour = label colour (confirmed from Figma). The remaining ~2px width difference comes from the Circular20 font not being installed (system fallback).
- No change to the Button component, its tokens or tests. `pnpm check`: 56 tests pass.

## 0.2.1 — 2026-12-02 · Visual validation

### Added
- `docs/figma-comparison-report.md`: every component measured in Storybook against the Figma exports (MATCH / MISMATCH / NOT VERIFIED).

### Fixed
- **Button icon ↔ label spacing** at Small and Normal was 4px; Figma is 8px (icon wrapper padding 4 + label spacer 4). New verified token `--orbit-button-{small,normal}-icon-spacing`; Large has no wrapper in Figma. Test added (56 tests).
- **Disabled Input text** rendered black because Figma has no value. It's now **Ink Light** (owner decision, recorded as a DECISION token).

## 0.2.0 — 2026-12-02 · Figma values applied

### Added
- Read-only plugin exports of Button, InputField and Checkbox (`../doc/*figma-export.json`), reviewed in `analysis/raw/figma-values-review.md`.
- **Primitive tokens:** the 37 Orbit library variables (colour, space, radius) and 4 library text styles the components are bound to, plus the Circular20 font family. All verified, each recording its Figma variable or style ID.
- `tokens/scripts/apply-figma-values.mjs` (`pnpm tokens:apply`): a reviewed token → node / layer / property map. It rebuilds `tokens.json`, aliasing primitives wherever Figma binds a variable.
- Tests for the Input bubble, the label icons and the primitive aliases (55 tests).

### Changed
- `tokens.json` restructured: 195 tokens, **178 verified**, 4 decisions, 12 unverified, 1 not found.
- **Button:** per-size radius (Large 12px), label spacers, no border (Figma has none), focus ring from DECISION tokens.
- **Input:** redesigned to match Figma. Help / Error icon before the label, a message bubble above the field shown only on focus (close button + Escape), Help border Blue Normal, borders drawn inside the 44px field.
- **Checkbox:** 24px control with a 20px box, focus / error ring as in Figma (2px Blue Light / Red Light), disabled and selected colours.
- Storybook banner now reports verified / decision / pending counts; new HelpFocused and ErrorFocused stories.

### Corrected
- Earlier docs said the file has no variables. It has no *local* ones, but the components are bound to a linked library.

## 0.1.0 — 2026-12-02

### Added
- Project structure: `@orbit-ds/tokens` (separate package) and `@orbit-ds/react` (components), plus Storybook in `apps/storybook`.
- Verified Figma **structure** for Button (`92:1340`), InputField (`311:260`) and Checkbox (`9:3221`, `1:2969`): properties, variants, node IDs → `analysis/raw/figma-structure-2026-12-02.json`.
- `tokens/tokens.json` with 133 token slots (2 semantic, 131 component), each recording its Figma source node. **All values unverified.**
- Token build (`build-tokens.mjs`): validation (namespace, duplicates, aliases, cycles, status rules) and generated `tokens.css` / `tokens.ts`.
- Extractor `extract-from-figma-export.mjs`: turns read-only plugin exports into a reviewable values file.
- React components: `Button`, `Input`, `Checkbox`, with tests (51), stories and documentation.
- Validation script `scripts/validate.mjs`.

### Known gaps
- No design values yet: the Figma MCP Starter-plan limit stopped value extraction. See README → "Current status".

### Decisions
- See README → "Assumptions and decisions".
