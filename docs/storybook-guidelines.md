# Storybook guidelines

Storybook 10.6.9 with the React + Vite framework. Config: `apps/storybook/.storybook/`; stories: `apps/storybook/stories/`.

## Run

```powershell
pnpm storybook
```
Opens on http://localhost:6006. Static build: `pnpm build-storybook` → `apps/storybook/storybook-static/`.

## What every component story file contains

| Story | Purpose |
|---|---|
| `Default` | Figma default variant, with controls for every supported prop |
| Variants / Sizes | One example per Figma option (built from the exported option constants) |
| States | Figma states. Button has an **All States** grid (Type × None / Hover / Active / Focus / Disabled) that shows interaction states without a mouse, using `storybook-addon-pseudo-states`: give the button a marker class and list it under `parameters.pseudo` (`hover`, `active`, `focusVisible`) |
| Usage example | A realistic composition (form, select-all group) |
| Docs page (`autodocs`) | Description, Figma → React mapping and accessibility notes |

Each story also shows a **token status banner**, generated from `@orbit-ds/tokens`. It says how many of the component's tokens are verified. While values are unverified, the preview shows structure and behaviour, **not** the final look, and the banner says so.

## Rules

- Stories show only what the component supports. Don't add props or variants to stories.
- Controls use the exported option lists, so they can't drift from the component.
- Demo icons copy Figma's default icon slots where the geometry is known (Button: "Placeholder" and a "Chevron forward" lookalike). The real Orbit icon set isn't part of this phase.
- `@storybook/addon-a11y` runs on every story with `test: 'error'`, so violations fail rather than warn.
- Telemetry is disabled in `main.ts`.
