# 07 · Icons, indicators and small controls

## Icons used by the in-scope components (VERIFIED names and sizes)

| Where | Figma icon (instance of) | Size | Colour |
|---|---|---|---|
| Button IconLeft / IconRight / Icon (default swaps) | `Placeholder` (default `92:586`), `Chevron…` (IconRight default `294:746`) | 16 / 20 / 24 by size | inherits label colour (Placeholder glyph: White at 20% opacity) |
| InputField label, Type=Help | `Information Circle` | 16 | Blue Normal |
| InputField label, Type=Error | `Alert Circle` | 16 | Red Normal |
| InputField message bubble | `Close / size=normal` | 20 | White |
| InputField Prefix / Suffix | default `308:13` (placeholder glyph) | 20 | **UNVERIFIED** (glyph has no fill) |
| Checkbox Selected=Yes | `Check` | 16 | White (disabled: Cloud Normal) |
| Checkbox Selected=Indeterminate | `Minus` | 16 | White (disabled: Cloud Normal) |

The **vector shapes** of these icons were not exported. **DECISION:** the components draw simple placeholder SVGs (info, alert, close, check, dash) in `currentColor`, marked `DECISION` in the code, until the Orbit icon set is brought in.

**DECISION:** Button and Input icon slots are `ReactNode` props (mirroring Figma instance swaps); no icon library is bundled.

## Indicators

| Item | Finding |
|---|---|
| `_Text` "Indicator" (`313:183`) | **VERIFIED:** a 20px vertical line in Ink Dark, shown only in Focus variants. It's the **text cursor**, so it maps to the native caret (`caret-color: Ink Dark`). |
| Checkbox focus / error ring | **VERIFIED:** "Outline" rectangle, 24px, 2px inside stroke, radius 8 (Radius 200). Focus = Blue Light, Error = Red Light. Implemented as a 2px `box-shadow` around the 20px box. |

## Small controls (future work)

| Page | ID | Status |
|---|---|---|
| Radio | `1:2830` | Future. Likely shares Checkbox colours (DECISION pending). |
| Switch | `337:2667` | Future |
| SegmentedSwitch | `319:410` | Future |
| Stepper | `420:6205` | Future |
| Slider | `333:147` | Future |
| `_Validation` (strength meter) | `313:191` | Future |
