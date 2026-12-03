# 06 · Spacing, typography and headings

## Summary

| Topic | Status | Notes |
|---|---|---|
| Spacing scale | **VERIFIED** (partial) | Library variables Space 100–400 = 4 / 8 / 12 / 16. Other steps in the library are UNVERIFIED. |
| Type styles | **VERIFIED** (partial) | 4 library text styles (see [01-foundations](01-foundations.md#4-typography-verified)). |
| Font family | **VERIFIED** | Circular20 (commercial). DECISION: system fallback until licensed. |
| Heading styles | **NOT FOUND** | None used by the three components. Out of scope. |

## Spacing as used by the components (VERIFIED)

| Where | Value | Token |
|---|---|---|
| Button padding (all sides): Small / Normal / Large | 8 / 12 / 16 | `--orbit-button-{size}-padding` → `--orbit-space-200/300/400` |
| Button label spacer ("Start/End spacing"): Small / Normal / Large | 4 / 4 / 8 | `--orbit-button-{size}-label-spacer` (raw values, not bound to variables) |
| Input: label row → field | 4 | `--orbit-input-stack-gap` → `--orbit-space-100` |
| Input: label icon gap / inset | 4 / 4 | `--orbit-input-label-icon-gap`, `-icon-inset` → `--orbit-space-100` |
| Input field padding | 12 | `--orbit-input-field-padding-x/-y` → `--orbit-space-300` |
| Input field gap (prefix / text / suffix) | 8 | `--orbit-input-field-gap` → `--orbit-space-200` |
| Input message bubble padding | 8 / 12 | `--orbit-input-message-padding-y/-x` → `--orbit-space-200/300` |
| Checkbox gap / text gap | 8 (Space 200) / 0 | **VERIFIED** (Figma MCP, `1:2969`) |

**Conflict:** InputField `Type=Default, Focus=False, Disabled=False` (`311:261`) uses padding 10 / 12 (40px tall, not bound to variables). All 8 other variants use Space 300 (44px). **DECISION:** use 44px everywhere (open question).

## Typography as used by the components (VERIFIED)

| Where | Style |
|---|---|
| Button label: Small / Normal / Large | Text/Small/Medium · Text/Normal/Medium · Text/Large/Medium |
| Input label | Text/Normal/Medium, Ink Dark |
| Input value text | 16 / 20, weight 450 (Circular20 Book), Ink Dark. **No text style** in Figma |
| Input placeholder | same, Ink Light |
| Input message bubble | Text/Normal/Regular, White |
| Checkbox label / description | **UNVERIFIED** |
