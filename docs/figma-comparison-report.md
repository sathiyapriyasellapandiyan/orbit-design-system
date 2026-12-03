# Figma vs implementation — comparison report

**Date:** 2026-12-02 · **Figma source:** read-only plugin exports `../doc/botton figma-export.json`, `inputfield figma-export.json`, `check box figma-export.json` (file `zMlVb3IiVFD4fzfCtyHxqu`, duplicated to drafts; node IDs identical to the original).

**Method:**
1. Expected values were read from the exports for every variant: 109 Button, 9 InputField, 12 Checkbox.
2. The components were rendered in Storybook, and the browser's **computed styles and measured boxes** were compared with those values by script.
3. Hover was confirmed with a real mouse and Focus with a real Tab key press.
4. Accessibility was checked with axe-core on the rendered stories.

| Status | Meaning |
|---|---|
| **MATCH** | Measured in the browser and equal to the Figma export |
| **MISMATCH** | Measured and different from Figma |
| **NOT VERIFIED** | Figma has no value for it, or it can't be measured. Needs confirmation |

> Measurement note: the browser pane runs at 150% display scaling. Chrome therefore reports 1px borders as 0.67px (one physical pixel). The CSS value was checked separately and is `1px`.

---

## Summary

| Component | Checks | MATCH | MISMATCH | NOT VERIFIED |
|---|---|---|---|---|
| Button | 36 rendered variants × 14–16 checks, plus a real hover | all | 0 (1 found and **fixed**: icon–label gap) | 5 |
| Input | 9 Figma states + bubble, ≈20 checks each | all | 0 | 4 |
| Checkbox | 12 Figma states, 9–13 checks each | all box checks | 0 | 3 (label / description) |

---

## 1. Button (`92:1340`)

| Item | Figma | React | Status |
|---|---|---|---|
| Properties: Type (6), Size (3), State (3), IconOnly, Label, IconLeft / IconRight + swaps | 10 properties | `variant`, `size`, `:hover` / `:active`, `icon`, `children`, `iconLeft` / `iconRight` | **MATCH** (`Type` → `variant` is a documented rename) |
| Background, 6 types × None / Hover / Active | e.g. Primary `#008F7B` / `#007565` / `#006153` | identical for all 18 | **MATCH** |
| Text colour, 6 types × 3 states | e.g. Primary Subtle `#007061` / `#005C4F` / `#004239` | identical for all 18 | **MATCH** |
| Hover rule really applied | — | real mouse hover gives `#007565` on Primary | **MATCH** |
| Height, Small / Normal / Large | 32 / 44 / 56 | 32 / 44 / 56 | **MATCH** |
| Padding | 8 / 12 / 16 | 8 / 12 / 16 | **MATCH** |
| Corner radius | 8 / 8 / 12 | 8 / 8 / 12 | **MATCH** |
| Border | none on any variant | none (0px) | **MATCH** |
| Label text | 13/16 · 15/20 · 16/24, weight 500 | same | **MATCH** |
| Label spacers (Start / End spacing) | 4 / 4 / 8 | 4 / 4 / 8 | **MATCH** |
| Icon size | 16 / 20 / 24 | 16 / 20 / 24 | **MATCH** |
| Icon-only width | 32 / 44 / 56 (square) | 32 / 44 / 56 | **MATCH** |
| **Icon ↔ label distance** | **8 / 8 / 8**: Small and Normal = icon wrapper padding 4 + spacer 4; Large = spacer 8 (no wrapper) | was 4 / 4 / 8 → **now 8 / 8 / 8**, both icons, measured | **MATCH** (fixed, see M1) |
| Duplicate default variant `2002:203` | identical to `92:1341` in every value | — | MATCH (no code impact; clean up in Figma) |
| Font face | Circular20 | system fallback (confirmed not installed, 2026-12-03) | **MISMATCH (font)**: text ≈2px narrower, so a "Label" Button is 55.3 / 68.1 / 86.5 wide vs Figma 57 / 70 / 89. Fix needs licensed font files |
| Icon drawings | "Placeholder" (rounded square, radius 3, 20% opacity) · "Chevron forward" (7 × 11.16 at 6.5, 4.42 in a 20px box) | stories now use the same placeholder and a chevron drawn to the same bounds (2026-12-03) | Placeholder **MATCH**; chevron **NOT VERIFIED** (exact vector not exported; bounds match) |
| Icon colour | glyph colour = label colour in every type (e.g. Product Dark on Primary Subtle) | icons use `currentColor` = label colour | **MATCH** (measured, 18 combinations) |
| Storybook state view | Figma shows None / Hover / Active as static variants | "All States" story shows them side by side (pseudo-states add-on); 60 buttons measured | **MATCH** |
| Focus state | not designed | DECISION ring: Blue Normal 2px | **NOT VERIFIED** (no Figma source) |
| Disabled state | not designed | native `disabled`, no styling | **NOT VERIFIED** (no Figma source) |
| Accessibility | — | native button, keyboard, names, axe | **MATCH**, except the Figma colour contrast below |
| Contrast: white on Product Normal | 4.02:1 | same (axe "serious") | Figma value. **Needs design decision** |

## 2. Input (InputField `311:260`)

| Item | Figma | React | Status |
|---|---|---|---|
| Properties: Type, Focus, Disabled, Label, Help / Error message, Prefix / Suffix | 11 properties | `help` / `error`, real focus, `disabled`, `label`, `prefix` / `suffix` | **MATCH** |
| Field height and padding | 44 / 12 (8 of 9 variants) | 44 / 12 | **MATCH** |
| Field height, Default + unfocused (`311:261`) | **40 / padding 10** | 44 / 12 | **NOT VERIFIED**: conflicting Figma variant; 44 chosen |
| Radius / background | 8 / White | 8 / White | **MATCH** |
| Border: Default · Help · Error · Focus · Error+Focus | Cloud Dark · Blue · Red · Blue · Red | same | **MATCH** |
| Disabled: Default · Help · Error | Cloud Normal bg; border Cloud Dark · Cloud Dark · Red | same | **MATCH** |
| Border drawn inside (doesn't add height) | inside stroke | inset shadow, 44px measured | **MATCH** |
| Label | 15/20, 500, Ink Dark | same | **MATCH** |
| Label → field gap | 4 | 4 | **MATCH** |
| Help / Error icon before the label | 16px, Blue / Red, gap 4, inset 4 | same (also in disabled) | **MATCH** (glyph is a placeholder) |
| Value text | 16/20, 450, Ink Dark | same | **MATCH** |
| Placeholder | Ink Light | Ink Light (also disabled) | **MATCH** |
| Message bubble shown only when focused | Focus=True variants only | hidden unfocused, shown focused | **MATCH** |
| Bubble: height, padding, radius, colours, text, gap, close, arrow, position | 36 · 8/12 · 8 · Blue/Red · White 15/20/450 · 8 · 20 · 8×4 inset 8 · flush above the label row, full width | identical | **MATCH** |
| Disabled field with a typed value: text colour | not shown in Figma (disabled variants only show the placeholder, in Ink Light) | **Ink Light `#657890`**, measured | DECISION (owner chose Ink Light, 2026-12-02) |
| Prefix / suffix icon colour | default Placeholder glyph `#252A31` (hidden layers, read 2026-12-03) | `#252A31` (verified token), measured | **MATCH** (fixed 2026-12-03) |
| Long label | one line, "…" at the end (truncation: ending) | was 2 lines → now 1 line with "…", measured | **MATCH** (fixed 2026-12-03) |
| Error bubble close icon | none: Error bubble is text only (text 319 in 343) | was shown → now none; text 319 in 343, measured | **MATCH** (fixed 2026-12-03) |
| Info / Alert / Close icon size | 13.33 in 16 · 13.33 in 16 · 9.87 in 20 | was 14.5 / 14.5 / 11.6 → now 13.33 / 13.33 / 9.86, measured | **MATCH** in size (shapes are lookalikes: vectors not exported) |
| Storybook state view | 9 variants side by side | "All States" grid, 343px wide, focus shown via pseudo-states; 9/9 measured | **MATCH** |
| Bubble close behaviour | Help bubble: close icon, no behaviour defined | Help close button hides it until refocus; Escape hides either bubble | DECISION |
| Accessibility | — | label, `aria-describedby`, `aria-invalid`, axe clean | **MATCH** |

## 3. Checkbox (`9:3221`)

| Item | Figma | React | Status |
|---|---|---|---|
| Properties: State (4) × Selected (3) | 12 variants | `hasError`, `disabled`, focus, `checked`, `indeterminate` | **MATCH** |
| Control / box size | 24 / 20 | 24 / 20 | **MATCH** |
| Box radius / border width | 6 / 1 | 6 / 1 | **MATCH** |
| Default: No · Yes · Indeterminate | no fill + Cloud Dark · Blue fill, white check · Blue fill, white minus | same | **MATCH** |
| Focus (real Tab): No · Yes | Blue border + 2px Blue Light ring (radius 8) | same | **MATCH** |
| Error: No · Yes · Indeterminate | Red border + 2px Red Light ring (also over the blue fill) | same | **MATCH** |
| Disabled: No · Yes · Indeterminate | Cloud Normal + Cloud Dark · Cloud Dark fill + Cloud Normal icon | same | **MATCH** |
| Icon size | 16 | 16 | **MATCH** |
| Check glyph | 9.31 × 7.89 at 3.26, 4.06 in the 16px box | was 11 × 9 → now 9.31 × 7.89 at 3.26, 4.06, measured | **MATCH** in size and position (shape is a lookalike: vector not exported) — fixed 2026-12-03 |
| Minus glyph | bar 8.26 × 1.2 at 3.87, 7.40 | was 10 × 2 → now 8.26 × 1.20 at 3.87, 7.40, measured | **MATCH** — fixed 2026-12-03 |
| Storybook state view | 12 variants (State × Selected), boxes only | "All States" grid, Focus row via pseudo-states; 12/12 measured | **MATCH** |
| Box ↔ text gap / label ↔ description gap | 8 (Space 200) / 0 | 8 / 0, measured | **MATCH** — read with the Figma MCP 2026-12-04 |
| Label | 15/20 Medium w500, Ink Dark #252A31, wrapper 24px (2 / 2 padding) | same, measured (24px high, top 0) | **MATCH** (font: Circular20 not installed, see Font) |
| Description | 13/16 Book w450, Ink Normal #4F5E71, at y 24 | same, measured (16px high, top 24); total height 40 | **MATCH** |
| Disabled label colour | no disabled "with text" variant in Figma | keeps Ink Dark (DECISION D29) | **NOT FOUND in Figma** |
| Accessibility | — | native checkbox, mixed state, name and description, axe clean | **MATCH** |
| Contrast: border / rings on white | 1.72:1 / ≈1.1:1 | same | Figma values. **Needs design decision** |

---

## Confirmed mismatch: FIXED (approved 2026-12-02)

**Result after the fix (measured in Storybook):** icon ↔ text = 8px on both sides for Small, Normal and Large; heights 32 / 44 / 56 and padding unchanged. New token `--orbit-button-{small,normal}-icon-spacing` = 4 (verified from 37 wrapper frames, both IconLeft and IconRight); `--orbit-button-large-icon-spacing` = not-found (no wrapper on Large). `pnpm check`: 56 tests pass.

**Original finding:**

**M1 — Button icon ↔ label distance (Small and Normal).**
- **Figma:** the icon sits in a wrapper with 4px padding on the label side (`IconLeft Wrapper` padding-right 4, `IconRight Wrapper` padding-left 4), plus the label's own 4px spacer, so 8px in total. Large has no wrapper; its 8px spacer gives 8px.
- **Fix:**
  - Add a verified token `--orbit-button-{size}-icon-spacing` (Small 4, Normal 4 from the wrapper padding; Large 0 because Large has no wrapper), mapped in `apply-figma-values.mjs`.
  - Apply it as the icon's side padding in `Button.css`.
  - Add a test that measures the 8px distance.
- **Scope:** Button only. No change to other sizes or variants.

## Decisions needed from you (not fixed without your answer)

1. ~~Disabled Input value colour~~: **decided: Ink Light** (DECISION token `--orbit-input-field-text-color-disabled`).
2. ~~Checkbox label / description~~: **decided: keep pending** — since resolved (2026-12-04): read from "Checkbox with text" (`1:2969`) with the Figma MCP.
3. ~~Input Default-unfocused 40px vs 44px~~: **decided: keep 44px** (8 of 9 Figma variants).
4. ~~Contrast~~: **decided: keep as designed**. Listed as a known limitation for the design owner (Primary text 4.02:1; borders 1.72:1; rings ≈1.1:1).

All decisions were made by the project owner on 2026-12-02.

---

## 4. Input inline label (Figma InputField Inline `311:353`) — added 2026-12-04

Source: Figma MCP reading `analysis/raw/figma-mcp-inputfield-variants-2026-12-04.json`. Measured in Storybook ("Inline All States").

| Item | Figma | React | Status |
|---|---|---|---|
| Height | 44 (field only, no label above) | 44 | **MATCH** |
| Label position | inside the field, before the value, starting at padding 12 | same | **MATCH** |
| Label text | 16/20 Medium, Ink Normal `#4F5E71`, truncates | same | **MATCH** |
| Label → value gap | 12 (Space 300) | 12 | **MATCH** |
| Help / Error icon | 16px, Blue / Red, 4px before the label | same | **MATCH** |
| Borders / background (9 variants) | as InputField | same | **MATCH** (9/9) |
| Bubble | inset 8 (327 wide), reaches 12px over the field top, arrow at 16, close on Help only | same | **MATCH** |
| Prefix with Help / Error | not present in Figma | not shown (warning in development) | **MATCH** |
| Font | Circular20 | system fallback | font not installed (known) |

## 5. InputPassword (Figma InputField Password `311:434` + _Validation `313:191`) — added 2026-12-04

| Item | Figma | React | Status |
|---|---|---|---|
| Overall size | 343 × 88 (label, field, meter) | 343 × 88 | **MATCH** |
| Label, field, borders, bubble (9 variants) | as InputField | same | **MATCH** (9/9) |
| Show / hide button | "Visibility" 20px, Ink Dark, 12px from the right edge | same; glyph 16.66 × 11.12 vs 16.67 × 11.11 | **MATCH** in size and position (shape is a lookalike) |
| Button behaviour / "visibility off" icon | not designed | toggles `type`, name changes, focus stays in field | DECISION (D25) |
| Meter position | 4px below the field, 16px tall | same | **MATCH** |
| Bar / text | 4px bar, Cloud Normal track, radius full; text 13/16 Medium right-aligned; each half of the row, 16px apart | same | **MATCH** |
| Weak / Medium / Strong | 22.22% Red · 52.78% Orange `#B36200` · 100% Green `#048724` | same | **MATCH** |
| Meter visibility | always shown (Medium) in Figma | only when `strength` is passed | DECISION (D24) |
| Contrast | Orange text 4.50:1, Green 4.67:1, Red 5.35:1 on white | same | passes AA (Orange exactly at the limit) |
