# 01 · Foundations

Source: Orbit Design System (Components) (Community), Figma file `zMlVb3IiVFD4fzfCtyHxqu`.
- Structure inspected 2026-12-02 with the official Figma MCP.
- Values read the same day from read-only plugin exports of the Button, InputField and Checkbox component sets (`../doc/*figma-export.json`).

Status labels used in every Orbit document:

| Label | Meaning |
|---|---|
| **VERIFIED** | Read directly from Figma. The source node, variable or style ID is recorded. |
| **UNVERIFIED** | Expected to exist, but not yet read from Figma or needs confirmation. |
| **NOT FOUND** | Looked for in the inspected design and not present. |
| **DECISION** | An explicit implementation choice. Not a Figma fact. |

## 1. Where Orbit's foundations live

| Foundation | Status | Evidence |
|---|---|---|
| Local variables in this file | **NOT FOUND** | 0 local variable collections. |
| Local styles in this file | **NOT FOUND** | 0 local text, paint or effect styles. |
| **Library variables bound to the components** | **VERIFIED** | 37 remote variables (29 colour, 4 space, 4 radius). |
| **Library text styles used by the components** | **VERIFIED** | 4 remote text styles. |
| Foundation pages (Colours, Typography…) | **NOT FOUND** | No such pages in this file. They belong to the linked library. |

The Orbit foundations come from a **linked Figma library**. Only the values the three components actually use were exported. The rest of the library (other shades, spacing steps, type sizes) is **UNVERIFIED** and is not invented here.

## 2. Colours (VERIFIED, library variables)

| Group | Shades |
|---|---|
| Product | Normal `#008F7B` (hover `#007565`, active `#006153`) · Light `#E1F4F3` (hover `#D6F0EC`, active `#BFE8E2`) · Dark `#007061` (hover `#005C4F`, active `#004239`) |
| Red | Normal `#D21C1C` (hover `#B91919`, active `#9D1515`) · Light `#FAEAEA` (hover `#F8E2E2`, active `#F3CECE`) · Dark `#970C0C` (hover `#890B0B`, active `#6D0909`) |
| Cloud | Normal `#E8EDF1` (hover `#DCE3E9`, active `#CAD4DE`) · Dark `#BAC7D5` |
| Ink | Dark `#252A31` · Light `#657890` |
| White | `#FFFFFF` (hover `#F1F4F7`, active `#E7ECF1`) |
| Blue | Normal `#0070C8` · Light `#E8F4FD` |

Code names: `--orbit-color-{group}-{shade}[-hover|-active]`, e.g. `--orbit-color-product-normal-hover`. White's shade is `default`: `--orbit-color-white-default`.

## 3. Spacing and radii (VERIFIED, library variables)

| Figma variable | Value | Token |
|---|---|---|
| Space 100 / 200 / 300 / 400 | 4 / 8 / 12 / 16 | `--orbit-space-100` … `--orbit-space-400` |
| Radius 150 / 200 / 300 / 400 | 6 / 8 / 12 / 16 | `--orbit-radius-150` … `--orbit-radius-400` |

`Radius 400` is bound somewhere in the exported sets, but no component token uses it.

## 4. Typography (VERIFIED)

| Library text style | Size / line height | Weight | Token prefix |
|---|---|---|---|
| Text/Small/Medium | 13 / 16 | 500 | `--orbit-text-small-medium-*` |
| Text/Normal/Medium | 15 / 20 | 500 | `--orbit-text-normal-medium-*` |
| Text/Large/Medium | 16 / 24 | 500 | `--orbit-text-large-medium-*` |
| Text/Normal/Regular | 15 / 20 | 450 | `--orbit-text-normal-regular-*` |

- **Font family:** `Circular20` (Medium = 500, Book = 450), read from every text run. It's a **commercial typeface**: loading it needs a web licence.
- **DECISION:** `--orbit-font-family-fallback` = `system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif` is used until the font is licensed and loaded.

## 5. Shadows / elevation
**NOT FOUND** in the three components (no effects). Effect styles in the library are **UNVERIFIED**.

## 6. Accessibility notes on the Figma palette (calculated, WCAG 2.1)

| Pair | Ratio | Requirement |
|---|---|---|
| White on Product Normal (Primary button) | **4.03:1** | Below 4.5:1 for normal-size text |
| Ink Light placeholder on White | 4.52:1 | Passes 4.5:1 |
| Cloud Dark border on White (Input, Checkbox) | **1.72:1** | Below 3:1 for UI component boundaries |
| Blue Light focus ring / Red Light error ring on White | **1.12 / 1.17:1** | Below 3:1 |

These are the Figma values, implemented as designed. They're listed as open questions for the design owner.
