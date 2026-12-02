# Figma → code mapping

Machine-readable version: [`mapping/figma-to-code.json`](../mapping/figma-to-code.json). Figma file `zMlVb3IiVFD4fzfCtyHxqu`.

Items are matched by **node ID**, never by layer name, so renaming a layer in Figma doesn't break the mapping.

## Button — `92:1340` → `src/components/Button`

| Figma | React |
|---|---|
| Type = Primary / Primary Subtle / Secondary / Critical / Critical Subtle / White | `variant="primary" \| "primarySubtle" \| "secondary" \| "critical" \| "criticalSubtle" \| "white"` |
| Size = Small / Normal / Large | `size="small" \| "normal" \| "large"` |
| State = None / Hover / Active | Real pointer states (`:hover`, `:active`) |
| IconOnly = True | `icon={…}` with no children, plus `aria-label` |
| Label | `children` |
| IconLeft / IconRight (+ instance swap) | `iconLeft={…}` / `iconRight={…}` |

## InputField — `311:260` → `src/components/Input`

| Figma | React |
|---|---|
| Type = Default | no `help`, no `error` |
| Type = Help + Help message | `help="…"`: info icon before the label, blue border, bubble above the field while focused |
| Type = Error + Error message | `error="…"`: alert icon, red border, red bubble while focused |
| Message bubble Close icon | close button (and Escape) hides the bubble until focus returns (DECISION) |
| Focus = True | real focus |
| Disabled = True | `disabled` |
| Label + ↳ Text | `label="…"` |
| Prefix / Suffix (+ instance swap) | `prefix={…}` / `suffix={…}` |
| `_Text` Placeholder = True | `placeholder="…"` |

## Checkbox — `9:3221` + Checkbox with text `1:2969` → `src/components/Checkbox`

| Figma | React |
|---|---|
| Selected = No / Yes | `checked` / `defaultChecked` |
| Selected = Indeterminate | `indeterminate` |
| State = Focus | real keyboard focus |
| State = Error | `hasError` |
| State = Disabled | `disabled` |
| Label / Description / Show description | `label` / `description` |

## Variant → token source nodes

Each token in `tokens/tokens.json` stores the exact variant node it must be read from (`source.figmaNodeId`). For example:

| Token | Read from |
|---|---|
| Token | Read from | Value |
|---|---|---|
| `--orbit-button-primary-background` | `92:1341` · fill | → `--orbit-color-product-normal` (#008F7B) |
| `--orbit-button-critical-background-hover` | `92:1685` · fill | → `--orbit-color-red-normal-hover` (#B91919) |
| `--orbit-button-small-height` | `92:1365` · height | 32px |
| `--orbit-input-field-border-color-error` | `311:278` · Input stroke | → `--orbit-color-red-normal` (#D21C1C) |
| `--orbit-checkbox-box-background-selected` | `9:3247` · Shape fill | → `--orbit-color-blue-normal` (#0070C8) |

The complete map is `tokens/scripts/apply-figma-values.mjs`. Each token's source node, layer, property and Figma variable ID are stored in `tokens/tokens.json`.
