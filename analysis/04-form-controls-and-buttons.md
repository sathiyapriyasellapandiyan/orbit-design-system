# 04 · Form controls and buttons

Everything in this file marked **VERIFIED** comes from the Figma file `zMlVb3IiVFD4fzfCtyHxqu` (inspected 2026-12-02). Raw data: [raw/figma-structure-2026-12-02.json](raw/figma-structure-2026-12-02.json).

Structure (component sets, properties, variants, node IDs) is **VERIFIED** (Figma MCP). Visual values are **VERIFIED** from read-only plugin exports of the three sets, reviewed in [raw/figma-values-review.md](raw/figma-values-review.md). Every value and token is in [09-buttons-and-controls-token-spec.md](09-buttons-and-controls-token-spec.md).

**Key behaviour found in the values (VERIFIED):** InputField shows Help / Error as an icon before the label, plus a message **bubble above the field that appears only while the field is focused** (`311:296`, `311:312`), not as text under the field.

---

## 1. Button — component set `92:1340` (page `92:1339`)

Figma description (**VERIFIED**): *"Button (desktop) — Displays a single important action a user can take."*

### Properties (VERIFIED)

| Figma property | Kind | Options / default |
|---|---|---|
| Type | Variant | Primary · Primary Subtle · Secondary · Critical · Critical Subtle · White — default **Primary** |
| Size | Variant | Small · Normal · Large — default **Normal** |
| State | Variant | None · Hover · Active — default **None** |
| IconOnly | Variant | True · False — default **False** |
| Label `#6782:0` | Text | "Label" |
| IconLeft `#6761:18` | Boolean | false |
| IconRight `#6761:17` | Boolean | false |
| ↳ IconLeft instance `#6761:16` | Instance swap | default component `92:586` |
| ↳ IconRight instance `#6761:19` | Instance swap | default component `294:746` |
| ↳ Icon instance `#6770:24` | Instance swap | default component `92:586` (icon-only) |

### Variants (VERIFIED)
6 types × 3 sizes × 3 states × 2 (IconOnly) = 108 expected. **109 found**: `Type=Primary, Size=Normal, State=None, IconOnly=False` exists twice (`92:1341` and `2002:203`). See open questions.

### States NOT FOUND in Figma
| State | Status | Implementation |
|---|---|---|
| Disabled | **NOT FOUND** | **DECISION:** support the native `disabled` attribute (no clicks, not focusable). No disabled colours until a design exists. |
| Focus | **NOT FOUND** | **DECISION:** visible `:focus-visible` outline using the shared focus tokens, with an accessible fallback. |
| Loading | **NOT FOUND** | Not implemented. |

---

## 2. InputField — component set `311:260` (page `311:224`)

Figma description (**VERIFIED**): *"InputField (desktop) — Offers users a simple input for a form."*

### Properties (VERIFIED)

| Figma property | Kind | Options / default |
|---|---|---|
| Type | Variant | Default · Help · Error — default **Default** |
| Focus | Variant | True · False — default **False** |
| Disabled | Variant | True · False — default **False** |
| Label `#6919:41` | Boolean | true |
| ↳ Text `#6919:48` | Text | "Label" |
| Help message `#6919:70` | Text | "Help message " |
| Error message `#6919:62` | Text | "Error message " |
| Prefix `#6918:14` | Boolean | false |
| Suffix `#6918:22` | Boolean | false |
| ↳ Prefix instance `#6917:6` | Instance swap | default `308:13` |
| ↳ Suffix instance `#6918:10` | Instance swap | default `308:13` |

### Variants (VERIFIED) — 9

| Variant | Node ID |
|---|---|
| Type=Default, Focus=False, Disabled=False | `311:261` |
| Type=Help, Focus=False, Disabled=False | `311:269` |
| Type=Error, Focus=False, Disabled=False | `311:278` |
| Type=Default, Focus=True, Disabled=False | `311:287` |
| Type=Help, Focus=True, Disabled=False | `311:296` |
| Type=Error, Focus=True, Disabled=False | `311:312` |
| Type=Default, Focus=False, Disabled=True | `311:327` |
| Type=Help, Focus=False, Disabled=True | `311:335` |
| Type=Error, Focus=False, Disabled=True | `311:344` |

### Related sets on the same page (VERIFIED, not implemented)
| Set | ID | Notes |
|---|---|---|
| InputField Inline | `311:353` | 9 variants, same properties, inline label. Future. |
| InputField Password | `311:434` | 9 variants, Suffix swap default `311:241`. Future. |
| `_Text` | `313:183` | Private part. Text · Placeholder (True/False) · Indicator (True/False). Indicator = the text cursor (VERIFIED: a 20px Ink Dark line shown only in Focus variants). The placeholder colour is read from its use inside the disabled InputField variants. |
| `_Validation` | `313:191` | Private part. Level Weak · Medium · Strong (likely a password-strength meter). Future. |

---

## 3. Checkbox — component set `9:3221` (page `9:3212`)

Figma description: **NOT FOUND** (empty).

### Properties (VERIFIED)

| Figma property | Kind | Options / default |
|---|---|---|
| State | Variant | Default · Focus · Error · Disabled — default **Default** |
| Selected | Variant | No · Yes · Indeterminate — default **No** |

### Variants (VERIFIED) — 12

| Variant | Node ID |
|---|---|
| State=Default, Selected=No | `9:3258` |
| State=Default, Selected=Yes | `9:3247` |
| State=Default, Selected=Indeterminate | `9:3233` |
| State=Focus, Selected=No | `9:3252` |
| State=Focus, Selected=Yes | `9:3239` |
| State=Focus, Selected=Indeterminate | `9:3225` |
| State=Error, Selected=No | `9:3255` |
| State=Error, Selected=Yes | `509:55173` |
| State=Error, Selected=Indeterminate | `509:55179` |
| State=Disabled, Selected=No | `9:3250` |
| State=Disabled, Selected=Yes | `9:3236` |
| State=Disabled, Selected=Indeterminate | `9:3222` |

### Checkbox with text — component `1:2969` (VERIFIED)
| Property | Kind | Default |
|---|---|---|
| Label `#1:2` | Text | "Label" |
| Description `#1:3` | Text | "Additional information" |
| Show description `#1:1` | Boolean | true |

Its Figma description reads *"Radio (desktop) … Radios enable users to pick exactly one option from a group"*. It looks copied from Radio (see open questions).

States **NOT FOUND**: Hover (not designed for any of the three components).
