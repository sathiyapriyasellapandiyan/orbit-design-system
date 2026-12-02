# Orbit Design System — Functional Requirements (Phase 1: Button, Input, Checkbox)

Derived from the project FRD (`../doc/frd.docx`, *AI-Driven Figma-to-Storybook Design System*) and scoped to the Orbit phase. Requirement IDs in brackets refer to that FRD.

## 1. Scope

| In scope | Out of scope (this phase) |
|---|---|
| Button, Input (Figma InputField), Checkbox | All other Figma pages (see [analysis/02](analysis/02-component-catalog.md)) |
| Token registry and generated CSS / TS | Tailwind preset, dark mode (no modes exist in Figma) |
| Storybook stories and docs | CI pipeline, pull-request automation, visual-regression baselines |
| Unit, accessibility and token tests | Publishing packages to a registry |

## 2. Requirements

| ID | Requirement | Acceptance | Status |
|---|---|---|---|
| OR-FX-01 [FR-FX-01/02] | Read the Orbit Figma file's pages, component sets, properties and variants. | Stored in `analysis/raw/` with node IDs. | **Done** (structure) |
| OR-FX-02 [FR-FX-02] | Read the visual values of every in-scope variant. | Values extracted for every variant. | **Done** via read-only plugin exports (Button, InputField, Checkbox). "Checkbox with text" not exported |
| OR-FX-03 [FR-FX-05] | Record file key, version and extraction date. | Present in raw files and `tokens.json` meta. | Partial: version ID not readable by plugin or MCP; record by hand |
| OR-FX-04 [FR-FX-06] | Identify items by node ID, not by name. | Token sources and mapping use node IDs. | **Done** |
| OR-TK-01 [FR-TK-01/03] | Single token registry; every value maps to exactly one CSS variable. | `build-tokens.mjs` rejects duplicates. | **Done** |
| OR-TK-02 [FR-TK-04] | Generate CSS variables and TypeScript from the registry. | `pnpm tokens:build`; freshness test. | **Done** |
| OR-TK-03 | Track source and verification status per token; export only verified (and labelled decisions). | Status rules enforced; tests. | **Done** |
| OR-TK-04 | Orbit namespace (`--orbit-*`, `@orbit-ds/*`); no foreign namespaces. | `pnpm validate`. | **Done** |
| OR-TK-05 | No circular or dangling aliases; tiers alias downward only. | Validator and tests. | **Done** |
| OR-TK-06 | Fill all token values from Figma. | Every token verified, not-found or an explicit decision. | **Mostly done**: 198 tokens; 180 verified, 5 decisions, 2 not found, 11 unverified (Checkbox text, Input icon colour) |
| OR-CM-01 [FR-CM-02/04] | Figma → code mapping table in the repo. | `mapping/figma-to-code.json`. | **Done** |
| OR-CF-01 [FR-CF-06] | Keyboard support, focus management, correct roles. | Tests and axe. | **Done** |
| OR-CF-02 [FR-CF-07] | One library entry point. | `src/index.ts`. | **Done** |
| OR-CF-03 [FR-CF-08] | Styling uses only registry tokens. | Token tests and `validate`. | **Done** |
| OR-CG-01 [FR-CG-04] | Forward refs; controlled and uncontrolled use. | Tests. | **Done** |
| OR-CG-02 [FR-CG-06] | Report what can't be implemented instead of guessing. | README open questions. | **Done** |
| OR-ST-01 [FR-ST-01/02/03] | One story per variant group and state, with controls. | Storybook builds; stories render. | **Done** |
| OR-CI-01 [FR-CI-01/02/03] | Type check, import check, token check. | `pnpm check`. | **Done** (local, not CI) |
| OR-CI-02 [FR-CI-04] | Automated accessibility checks. | axe in unit tests; addon-a11y in Storybook. | **Done** (contrast pending colours) |
| OR-CI-03 [FR-CI-05] | Visual comparison with Figma. | Rendered styles measured against Figma values. | **Done** (measured comparison: `docs/figma-comparison-report.md`). Automated visual-regression images not set up |

## 3. Human checkpoints (from the project FRD)

| Gate | Phase 1 meaning |
|---|---|
| Gate 1: spec approval | A designer reviews `analysis/04` and `analysis/09`, and answers the open questions in the README. |
| Gate 2: engineer review | Review of components, tests and token rules. |
| Gate 3: visual sign-off | After values are verified, compare Storybook with Figma. |
