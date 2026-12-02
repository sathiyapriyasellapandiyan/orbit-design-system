# Extracted Figma values — review before applying (2026-12-02)

Source: read-only plugin exports in `../doc/` (`botton`, `inputfield`, `check box figma-export.json`; the Checkbox set was re-exported at 10:21 and its values are identical to the first export), taken from a duplicate of the Orbit file. Node IDs match the original (`92:1340`, `311:260`, `9:3221`). Flattened data: [figma-values.json](figma-values.json).

## 1. Correction to earlier analysis

The file has no **local** variables or styles, but the components **are bound to a linked library**:
- **37 library variables**: 29 colours, 4 spacing, 4 radius.
- **4 library text styles**.

Earlier docs said "UNVERIFIED (not checked)"; this is now **VERIFIED**. So Orbit *does* have a primitive layer. It lives in a library rather than in this file.

### Library variables used (VERIFIED, remote)

| Group | Variables (value) |
|---|---|
| Product | Product Normal `#008F7B` · :hover `#007565` · :active `#006153` · Product Light `#E1F4F3` · :hover `#D6F0EC` · :active `#BFE8E2` · Product Dark `#007061` · :hover `#005C4F` · :active `#004239` |
| Red | Red Normal `#D21C1C` · :hover `#B91919` · :active `#9D1515` · Red Light `#FAEAEA` · :hover `#F8E2E2` · :active `#F3CECE` · Red Dark `#970C0C` · :hover `#890B0B` · :active `#6D0909` |
| Cloud | Cloud Normal `#E8EDF1` · :hover `#DCE3E9` · :active `#CAD4DE` · Cloud Dark `#BAC7D5` |
| Ink | Ink Dark `#252A31` · Ink Light `#657890` |
| White | White `#FFFFFF` · :hover `#F1F4F7` · :active `#E7ECF1` |
| Blue | Blue Normal `#0070C8` · Blue Light `#E8F4FD` |
| Space | Space 100 = 4 · Space 200 = 8 · Space 300 = 12 · Space 400 = 16 |
| Border radius | Radius 150 = 6 · Radius 200 = 8 · Radius 300 = 12 · Radius 400 = 16 |

### Library text styles (VERIFIED)
| Style | Size / line height | Weight | Font (from text runs) |
|---|---|---|---|
| Text/Small/Medium | 13 / 16 | 500 | Circular20 Medium |
| Text/Normal/Medium | 15 / 20 | 500 | Circular20 Medium |
| Text/Large/Medium | 16 / 24 | 500 | Circular20 Medium |
| Text/Normal/Regular | 15 / 20 | 450 | Circular20 Book |
| *(no style)* input value text | 16 / 20 | 450 | Circular20 Book |

## 2. Button (VERIFIED)

| Type | None (bg / text) | Hover | Active |
|---|---|---|---|
| Primary | Product Normal / White | Product Normal :hover / White | Product Normal :active / White |
| Primary Subtle | Product Light / Product Dark | Product Light :hover / Product Dark :hover | Product Light :active / Product Dark :active |
| Secondary | Cloud Normal / Ink Dark | Cloud Normal :hover / Ink Dark | Cloud Normal :active / Ink Dark |
| Critical | Red Normal / White | Red Normal :hover / White | Red Normal :active / White |
| Critical Subtle | Red Light / Red Dark | Red Light :hover / Red Dark :hover | Red Light :active / Red Dark :active |
| White | White / Ink Dark | White :hover / Ink Dark | White :active / Ink Dark |

| Size | Height | Padding (all sides) | Label spacer | Radius | Text style | Icon (icon-only) |
|---|---|---|---|---|---|---|
| Small | 32 | Space 200 (8) | 4 | Radius 200 (8) | Text/Small/Medium | 16 |
| Normal | 44 | Space 300 (12) | 4 | Radius 200 (8) | Text/Normal/Medium | 20 |
| Large | 56 | Space 400 (16) | 8 | **Radius 300 (12)** | Text/Large/Medium | 24 |

- **NOT FOUND:** borders (no Button variant has a stroke), Disabled, Focus.
- Colours don't change with size (checked across all 109 variants). The label sits between "Start/End spacing" spacers, so its total side spacing is padding + spacer (12 / 16 / 24).

## 3. InputField (VERIFIED)

| Part | Value |
|---|---|
| Stack gap (label ↔ field) | Space 100 (4) |
| Label | Text/Normal/Medium, Ink Dark |
| Label icon (Help / Error) | 16px, Information Circle (Blue Normal) / Alert Circle (Red Normal), gap Space 100; label row padding-left 4 |
| Field | radius Radius 200 (8), border 1px inside, padding Space 300 (12), gap Space 200 (8), background White |
| Field border | Default: Cloud Dark · Help: **Blue Normal (even unfocused)** · Error: Red Normal · Focus: Blue Normal |
| Value text | Circular20 Book 16/20, Ink Dark |
| Placeholder | Ink Light (`_Text` Placeholder=True inside disabled variants) |
| Disabled | background Cloud Normal, border Cloud Dark (Error + Disabled keeps the red border) |
| `_Text` "Indicator" | a 20px line in Ink Dark shown only in Focus variants: **the text cursor** (no implementation needed) |
| **Help / Error message** | **Shown only when Focus=True**, as a bubble *above* the field: background Blue Normal (help) / Red Normal (error), padding 8 / 12, radius 8, gap 8, text Text/Normal/Regular in White, an 8×4 arrow, and a **Close** icon (20px, White) |

**Conflict:** `Type=Default, Focus=False` is 40px tall (padding 10/12); the other 8 variants are 44px (padding 12).

## 4. Checkbox (VERIFIED)

| State | Box |
|---|---|
| Default / No | 20px, radius Radius 150 (6), border 1px Cloud Dark, **no fill** |
| Default / Yes, Indeterminate | fill Blue Normal, no border, White Check / Minus icon (16px) |
| Focus | + ring: 24px, radius 8, 2px **Blue Light** · box border Blue Normal |
| Error | + ring 2px **Red Light** · box border Red Normal (also when selected, over the blue fill) |
| Disabled / No | fill Cloud Normal, border Cloud Dark |
| Disabled / Yes, Indeterminate | fill Cloud Dark, icon Cloud Normal |

- **Not exported:** "Checkbox with text" (`1:2969`), so the label and description styles are still UNVERIFIED.

## 5. Accessibility observations (to discuss)

- Focus ring **Blue Light `#E8F4FD` on white is about 1.1:1**, below WCAG 1.4.11's 3:1 for non-text contrast. Figma also turns the box border Blue Normal, which helps, but the ring itself is nearly invisible.
- The InputField message only appears on focus. Screen-reader users still need it, so it must stay linked through `aria-describedby` even while hidden.
