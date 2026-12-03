# Decisions and open questions

Everything here is an **implementation choice** (not a Figma fact) or a question for the design owner. Figma facts are in [figma-comparison-report.md](figma-comparison-report.md) and [../analysis/](../analysis/).

## Implementation decisions

| # | Decision | Why |
|---|---|---|
| D1 | Primitives = only the Figma library variables and text styles the components are bound to; component tokens alias them; unbound measurements stay component tokens | Preserves Figma's relationships without inventing a palette |
| D2 | Unverified and not-found tokens are not exported to CSS | Only verified values count as confirmed design tokens |
| D3 | Button `Type` → React prop `variant` | `type` is the native HTML button attribute |
| D4 | Button defaults to `type="button"` | Avoids accidental form submission |
| D5 | Button supports the native `disabled` attribute, with no disabled styling | Figma has no disabled Button design |
| D6 | Button focus ring: Blue Normal, 2px, offset 2 (DECISION tokens) | Figma has no Button focus design; Blue Light would be invisible on most types |
| D7 | Input Type is derived from the `help` / `error` props; error wins | Figma Type is a single value; avoids conflicting props |
| D8 | Lookalike SVGs for the info, alert, close and check icons, drawn to Figma's exact glyph bounds; the Checkbox minus is reproduced exactly (8.26 × 1.2 bar) | Orbit icon vector paths weren't exported (sizes and positions are verified) |
| D9 | Icons are `ReactNode` props; no icon library bundled | Mirrors Figma instance swaps; keeps dependencies minimal |
| D10 | `tokens.css` and `tokens.ts` are generated from `tokens.json` | The outputs can never disagree |
| D11 | Storybook 10.6, Vite 7, TypeScript 5.9 (not the newest majors) | Stability; pnpm's release-age safety rule |
| D12 | pnpm install scripts stay blocked (esbuild denied explicitly) | Supply-chain safety; esbuild works without its script |
| D13 | Storybook telemetry disabled | Don't send project usage data |
| D14 | Component categories in the catalog are inferred from page names | Only three pages were opened |
| D15 | Input message bubble: the Help bubble's close button (Figma: Help only) and Escape hide it until focus returns; it's always linked by `aria-describedby` | Figma shows a close icon but no behaviour; screen readers must get the message |
| D16 | Input height is 44px in every state | 8 of 9 Figma variants (owner confirmed 2026-12-02) |
| D17 | Figma *inside* strokes are drawn as an inset shadow (Input) or inside a fixed-size box (Checkbox) | Keeps Figma's exact sizes |
| D18 | A selected Checkbox uses its fill colour as the border | Same look as Figma; one box size in every state |
| D19 | System fallback font after Circular20 | Commercial font, not licensed here |
| D20 | Disabled Input typed text uses Ink Light | Not shown in Figma; owner chose Ink Light (2026-12-02) |
| D21 | Figma colour contrast kept as designed | Owner decision (2026-12-02); flagged as a known limitation |
| D22 | ~~Checkbox label / description stay unverified until "Checkbox with text" is exported~~ — resolved 2026-12-04: read with the Figma MCP | Owner decision (2026-12-02) |

| D23 | Inline label is an option on Input (`labelPosition="inline"`), not a separate component | Same behaviour and field; avoids duplicated code (owner approved 2026-12-04) |
| D24 | InputPassword shows the strength meter only when `strength` is passed; the app decides the level | Figma always shows "Medium"; a meter without a real level would mislead (owner approved) |
| D25 | Password show / hide keeps the same eye icon; the button is named "Show password" / "Hide password"; focus stays in the field | Figma has no "visibility off" icon or behaviour (owner approved) |
| D26 | Inline: no prefix together with help / error | Figma's Inline Help / Error variants have no Prefix layer (owner approved) |
| D27 | Token values for Inline / Password come from a saved Figma MCP reading (`analysis/raw/figma-mcp-inputfield-variants-2026-12-04.json`) read by `tokens:apply` | Verified Figma data without a plugin export (owner approved) |
| D28 | Password show / hide button focus ring: Blue Normal, 2px (decision tokens) | Figma has no focus design for it |
| D29 | Disabled Checkbox label keeps its normal colour (Ink Dark); `checkbox.label.color-disabled` stays not-found | Figma has no disabled "Checkbox with text"; the disabled box shows the state |

## Open questions for the design owner

1. ~~Checkbox label / description styles~~: resolved 2026-12-04 (read with the Figma MCP). Still open: should a disabled label look different? Figma has no disabled "Checkbox with text".
2. **Duplicate Button variant:** `Type=Primary, Size=Normal, State=None, IconOnly=False` exists twice (`92:1341`, `2002:203`), identical. Remove one in Figma.
3. **Button disabled and focus** aren't designed.
4. **Contrast:** Primary text 4.02:1; Cloud Dark borders 1.72:1; Blue Light / Red Light rings ≈1.1:1.
5. **Circular20 web licence.**
6. ~~Prefix / suffix icon colour~~: resolved; read from the hidden Placeholder glyph (`#252A31`).
7. **"Checkbox with text"** carries a description copied from Radio.
8. **Hover** for Input and Checkbox isn't designed. Confirm it isn't needed.
9. **Figma file version ID** for traceability (File → Show version history).
