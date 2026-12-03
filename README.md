# Orbit Design System

A small, carefully verified **React + TypeScript** component library and **design-token** package, built from the *Orbit Design System (Components) (Community)* Figma file.

This is a **demo / learning project**. It contains **Button**, **Input** (with an inline-label option), **InputPassword** and **Checkbox**. Every visual value was taken from the Figma file and checked against it in Storybook. Anything that couldn't be verified is labelled as such.

---

## Contents
- [Project goals](#project-goals)
- [Technologies](#technologies)
- [Features](#features)
- [Installation](#installation)
- [Running the project](#running-the-project)
- [Running tests and checks](#running-tests-and-checks)
- [Components](#components)
- [Folder structure](#folder-structure)
- [Token architecture](#token-architecture)
- [Figma-to-code workflow](#figma-to-code-workflow)
- [Current status](#current-status)
- [Known limitations and future improvements](#known-limitations-and-future-improvements)
- [Further documentation](#further-documentation)

---

## Project goals

1. **Figma is the source of truth.** Colours, sizes, spacing, radii and typography come from the Figma file, never from guesses.
2. **Every value is traceable.** Each design token records the Figma node, variable or style it came from, and whether it is *verified*, *unverified*, *not found* or an explicit *decision*.
3. **One token source, many outputs.** `tokens.json` generates CSS variables and TypeScript, so they can't disagree.
4. **Accessible, native components.** Real `<button>`, `<input>` and `<label>` elements, keyboard support, and automated accessibility checks.
5. **Easy to extend.** A clear pattern for adding the next component (see [CONTRIBUTING.md](CONTRIBUTING.md)).

## Technologies

| Area | Tool (exact version) |
|---|---|
| Runtime | Node.js 24, pnpm 12.23 (workspace) |
| UI | React 19.2.9, TypeScript 5.9.3 |
| Build / dev server | Vite 7.3.8 |
| Component catalogue | Storybook 10.6.9 (`@storybook/react-vite`, addon-docs, addon-a11y, storybook-addon-pseudo-states) |
| Tests | Vitest 4.1.12, Testing Library (React 16.3.3, user-event 14.6.13, jest-dom 7.0.1), jsdom 27.4.0 |
| Accessibility checks | axe-core 4.14.1 (in unit tests and in Storybook) |
| Styling | Plain CSS with CSS custom properties (`--orbit-*`); no CSS framework |

## Features

- **3 components:** Button (6 types × 3 sizes, icon-only, left/right icons), Input (help / error message bubble, prefix / suffix, disabled), Checkbox (checked, indeterminate, error, disabled, label + description).
- **227 design tokens:** 208 verified from Figma, in three tiers (primitive → semantic → component), with aliases that mirror Figma's library variables.
- **Token pipeline:** validation of naming, duplicates, aliases, alias cycles and status rules, plus generated CSS and TypeScript.
- **Figma extraction scripts:** turn read-only Figma plugin exports and Figma MCP readings into tokens (`pnpm tokens:apply`).
- **75 automated tests:** rendering, every Figma option, mouse and keyboard interaction, disabled states, accessible names, axe accessibility scan, and token usage.
- **Project validation:** components may use only Orbit tokens; no hard-coded colours or sizes.
- **Storybook:** every variant, size and state, with controls, usage examples, accessibility notes and a token-status banner.

## Installation

You need **Node.js 24** and **pnpm** installed.

```powershell
git clone <your-repository-url> orbit-design-system
```
```powershell
cd orbit-design-system
```
```powershell
pnpm install
```

> pnpm 12 blocks package install scripts by default. This project explicitly denies esbuild's script (`pnpm-workspace.yaml`), which it doesn't need on Windows.

## Running the project

```powershell
pnpm storybook
```
Opens the component catalogue at **http://localhost:6006**.

To build a static Storybook site into `apps/storybook/storybook-static`:
```powershell
pnpm build-storybook
```

**Using the components in an app** (inside this workspace):
```tsx
import '@orbit-ds/tokens/tokens.css';
import { Button, Input, Checkbox } from '@orbit-ds/react';

export function Example() {
  return (
    <form>
      <Input label="Email" help="We send the ticket here" />
      <Checkbox label="Add travel insurance" />
      <Button type="submit">Book</Button>
    </form>
  );
}
```
The packages are `private` and not published to npm.

## Running tests and checks

| Command | What it does |
|---|---|
| `pnpm check` | **Runs everything below in order.** Use this before every commit |
| `pnpm tokens:check` | Validates `tokens.json` and confirms the generated files are up to date |
| `pnpm typecheck` | TypeScript checks (components, stories, tests, tokens package) |
| `pnpm test` | All unit tests once (`pnpm test:watch` to re-run on save) |
| `pnpm validate` | Project rules: Orbit-only names, token-only styling, no raw values |

Results from the last full run are in [docs/validation-and-testing.md](docs/validation-and-testing.md).

## Components

| Component | Figma source | Highlights | Docs |
|---|---|---|---|
| **Button** | `Button` set `92:1340` (109 variants) | `variant`: primary · primarySubtle · secondary · critical · criticalSubtle · white; `size`: small · normal · large; hover / active; left / right / icon-only | [COMPONENTS.md#button](COMPONENTS.md#button) |
| **Input** | `InputField` set `311:260` (9 variants) | label, `help` / `error` with icon and a message bubble shown on focus, prefix / suffix, disabled | [COMPONENTS.md#input](COMPONENTS.md#input) |
| **Input, inline label** | `InputField Inline` set `311:353` (9 variants) | `labelPosition="inline"`: label inside the field | [COMPONENTS.md#inline-label-figma-inputfield-inline-311353](COMPONENTS.md#inline-label-figma-inputfield-inline-311353) |
| **InputPassword** | `InputField Password` set `311:434` (9 variants) + `_Validation` `313:191` | show / hide button, optional Weak / Medium / Strong meter | [COMPONENTS.md#inputpassword](COMPONENTS.md#inputpassword) |
| **Checkbox** | `Checkbox` set `9:3221` (12 variants) | checked, indeterminate, error, disabled, keyboard focus ring, label and description | [COMPONENTS.md#checkbox](COMPONENTS.md#checkbox) |

## Folder structure

```
orbit-design-system/
├── README.md · COMPONENTS.md · CONTRIBUTING.md · FRD.md
├── package.json              @orbit-ds/react — components, scripts, dev tools
├── pnpm-workspace.yaml       workspace (tokens package) + install-script policy
├── pnpm-lock.yaml            exact dependency versions
├── tsconfig.json · vitest.config.ts · vitest.setup.ts
│
├── src/                      component library
│   ├── index.ts              public entry: Button, Input, Checkbox
│   ├── utils/                cx(), devWarning()
│   └── components/
│       ├── Button/           Button.tsx · Button.css · Button.test.tsx · index.ts
│       ├── Input/            Input.tsx · Input.css · Input.test.tsx · index.ts  (incl. inline label)
│       ├── InputPassword/    InputPassword.tsx · .css · .test.tsx · index.ts
│       └── Checkbox/         Checkbox.tsx · Checkbox.css · Checkbox.test.tsx · index.ts
│
├── tokens/                   @orbit-ds/tokens — separate, reusable package
│   ├── tokens.json           SOURCE OF TRUTH for every design value
│   ├── src/                  tokens.css + tokens.ts (generated) · index.ts
│   └── scripts/              build-tokens · apply-figma-values · extract-from-figma-export
│
├── apps/storybook/           .storybook config + stories
├── tests/                    shared test helpers + token registry tests
├── scripts/validate.mjs      project rules check
├── mapping/figma-to-code.json  Figma node IDs → React files, props, tokens
├── analysis/                 design analysis 01–09 + raw Figma structure
└── docs/                     guides, comparison report, validation results, change log
```

## Token architecture

Tokens live in **`tokens/tokens.json`** and are organised in three tiers:

| Tier | What it holds | Example |
|---|---|---|
| **Primitive** | The Orbit library variables and text styles the components are bound to in Figma (colours, spacing, radii, type) | `--orbit-color-product-normal: #008F7B` |
| **Semantic** | Shared roles | `--orbit-focus-ring-color: var(--orbit-color-blue-light)` |
| **Component** | One value for one component, usually an **alias** of a primitive | `--orbit-button-primary-background: var(--orbit-color-product-normal)` |

Each token has a **status**:

| Status | Meaning | Exported to CSS? |
|---|---|---|
| `verified` | Read from Figma; source node / variable recorded | Yes |
| `decision` | Explicit implementation choice (not in Figma) | Yes, in a separately labelled block |
| `unverified` | Not yet read from Figma | No |
| `not-found` | Figma has no value for it | No |

`pnpm tokens:build` validates the file and generates `tokens/src/tokens.css` and `tokens/src/tokens.ts`. **Never edit those two files by hand.** Details: [analysis/05-pipeline-and-token-isolation.md](analysis/05-pipeline-and-token-isolation.md).

## Figma-to-code workflow

```
Figma file ─▶ read-only export (plugin or Figma MCP) ─▶ pnpm tokens:apply ─▶ tokens.json
                                                                                  │
                                         pnpm tokens:build ◀──────────────────────┘
                                                  │
                         tokens.css / tokens.ts ─▶ components (CSS uses var(--orbit-…) only)
                                                  │
                         pnpm check  +  Storybook visual comparison against Figma values
```

1. **Export:** in a duplicate of the Figma file, select a component set and run the read-only *Design Data Exporter* plugin. The plugin isn't part of this repository; the Figma MCP server can be used instead when available.
2. **Apply:** `pnpm tokens:apply <export files…> analysis/raw/figma-mcp-inputfield-variants-2026-12-04.json` maps each token to its exact Figma node, layer and property (`tokens/scripts/apply-figma-values.mjs`). Bound Figma variables become aliases.
3. **Build:** `pnpm tokens:build`.
4. **Check:** `pnpm check`, then compare in Storybook ([docs/figma-comparison-report.md](docs/figma-comparison-report.md) shows how).

## Current status

| Area | Status |
|---|---|
| Button | ✅ Matches Figma for all types, sizes, states and icon layouts (measured) |
| Input | ✅ Matches Figma for all 9 states, including the message bubble (measured) |
| Checkbox | ✅ Box matches all 12 Figma states. ⏳ Label / description text not yet verified |
| Input inline / InputPassword | ✅ All 9 + 9 Figma variants match, strength meter levels match (measured) |
| Tokens | 227 total: 208 verified · 7 decisions · 10 unverified · 2 not found |
| Tests and checks | ✅ 75 tests, type check, token check, project validation, Storybook build |
| Visual comparison | [docs/figma-comparison-report.md](docs/figma-comparison-report.md) |

## Known limitations and future improvements

**Known limitations**
- **Checkbox label / description styles** are not verified ("Checkbox with text", Figma `1:2969`, wasn't exported). The text is unstyled and sits directly next to the box.
- **Font:** Figma uses *Circular20*, a commercial font. It isn't included; a system font is shown instead, so text widths differ slightly from Figma.
- **Icons:** Orbit's icon drawings weren't exported. Simple placeholder icons are used; their *sizes* match Figma.
- **Colour contrast (as designed in Figma):** white text on the Primary button is 4.02:1 (WCAG asks for 4.5:1). Input/Checkbox borders (1.72:1) and focus/error rings (≈1.1:1) are below 3:1. Kept as designed; flagged for the design owner.
- **Not designed in Figma:** Button focus and disabled looks, Input/Checkbox hover. The Button focus ring is an implementation decision.
- **Input height:** one Figma variant is 40px, the other eight are 44px; 44px is used everywhere.
- **Figma plugin exports are not in this repository** (the Inline / Password MCP reading is: `analysis/raw/figma-mcp-inputfield-variants-2026-12-04.json`). To re-run `tokens:apply` for Button, Input and Checkbox, export those sets again.
- **InputPassword:** Figma has no "visibility off" icon and no rule for strength; the eye stays the same and the app supplies the level.
- **Not published:** the packages are private workspace packages; there's no npm release or CI pipeline yet.

**Future improvements**
- Export "Checkbox with text" and verify the remaining checkbox tokens.
- License and load the Circular20 web font, and bring in the Orbit icon set.
- Add the next components (e.g. Radio, Switch, Textarea) following [CONTRIBUTING.md](CONTRIBUTING.md).
- Continuous integration (run `pnpm check` on every pull request) and visual regression tests.

## Further documentation

| File | Contents |
|---|---|
| [COMPONENTS.md](COMPONENTS.md) | Props, variants, states and examples for each component |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to add components; token, coding and testing rules |
| [docs/figma-comparison-report.md](docs/figma-comparison-report.md) | Figma vs implementation, item by item |
| [docs/validation-and-testing.md](docs/validation-and-testing.md) | All checks and their latest results |
| [docs/decisions-and-open-questions.md](docs/decisions-and-open-questions.md) | Every implementation decision, and open questions for the designer |
| [docs/figma-to-code-mapping.md](docs/figma-to-code-mapping.md) | Figma property → React prop mapping |
| [docs/change-log.md](docs/change-log.md) | Version history |
| [analysis/](analysis/) | Detailed Figma analysis (foundations, components, token spec) |
| [FRD.md](FRD.md) | Functional requirements for this phase |

**Design source note:** this project is based on the *Orbit Design System (Components) (Community)* Figma file. "Orbit" and its visual design belong to their original authors. Check the source file's licence before using this work publicly.
