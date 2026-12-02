# 05 · Token pipeline and isolation

## 1. One source, three outputs

```
Figma file ──(read-only export: MCP or plugin)──▶ doc/*figma-export.json
                                                        │  pnpm tokens:apply  (reviewed token→node map
                                                        │  in apply-figma-values.mjs)
                                                        ▼
                                              tokens/tokens.json   ◀── single source of truth
                                                        │  pnpm tokens:build
                              ┌─────────────────────────┼──────────────────────────┐
                              ▼                         ▼                          ▼
                    tokens/src/tokens.css      tokens/src/tokens.ts        tokens/tokens.json
                    (--orbit-* variables)      (typed accessors)           (JSON for other tools)
                              │
                              ▼
                 src/components/*/*.css  (var(--orbit-…) only)
```

- `tokens.css` and `tokens.ts` are **generated**. Editing them by hand is caught by `pnpm tokens:check` and by the token tests.
- **DECISION:** the reference repository hand-wrote its CSS and TS files. Orbit generates them so the three outputs can never disagree.

## 2. Namespace and isolation

| Rule | Example |
|---|---|
| Every CSS variable starts with `--orbit-` | `--orbit-button-primary-background` |
| The TypeScript API uses the `orbit` prefix | `orbitTokens`, `orbitVar()`, `OrbitTokenName` |
| The npm scope is `@orbit-ds/*` | `@orbit-ds/tokens`, `@orbit-ds/react` |
| Component classes start with `orbit-` | `.orbit-button--primary` |
| Private routing variables start with `--_` and hold no design values | `--_btn-background` |

Orbit sets variables only on `:root`, under its own prefix, so it can't collide with another design system on the same page. `pnpm validate` fails if a component stylesheet uses a non-Orbit variable, or if any code mentions the reference system's name.

## 3. Tiers

| Tier | Purpose | Current content | Why |
|---|---|---|---|
| `primitive` | Raw palette and scales | 51: the 37 **library variables** and 4 **library text styles** the components are bound to, plus the font family and the fallback-font DECISION | The file has no local variables, but its components are bound to a linked Orbit library. |
| `semantic` | Meaning-based roles | 2: `focus.ring-color` (→ Blue Light), `focus.ring-width` (2) | From the Checkbox focus outline. |
| `component` | Values for one component | 142 (Button 70, Input 45, Checkbox 27) | Alias a primitive where Figma binds the property to a variable or style; otherwise the raw Figma value. |

**Alias rules (enforced by `build-tokens.mjs`):**
- An alias is written `{tier.path}`, e.g. `"$value": "{primitive.color.product.normal}"`.
- Primitives can't be aliases. A token may alias only the same or a lower tier (component → semantic → primitive).
- An alias must exist and have the same `$type`. Alias cycles are rejected.
- A **verified** token can't alias an unverified one.

## 4. Token record format

```json
"background": {
  "$type": "color",
  "$value": "{primitive.color.product.normal}",
  "status": "verified",
  "source": {
    "fileKey": "zMlVb3IiVFD4fzfCtyHxqu",
    "figmaVariant": "Type=Primary, Size=Normal, State=None, IconOnly=False",
    "figmaLayer": ".",
    "figmaProperty": "fill",
    "figmaNodeId": "92:1341",
    "method": "figma-export",
    "figmaVariableId": "VariableID:…/…"
  },
  "description": "Background, Type=Primary, Size=Normal, State=None, IconOnly=False"
}
```

| `status` | Exported to `tokens.css`? | Rule |
|---|---|---|
| `verified` | Yes, in the VERIFIED block | Needs a value and `source.figmaNodeId`. |
| `decision` | Yes, in a separate, labelled DECISION block | Needs a value; is an implementation choice. |
| `unverified` | **No** | Value is `null` or awaiting confirmation. |
| `not-found` | **No** | Value must be `null`. |

## 5. Naming convention

`--orbit-{component}-{part?}-{property}-{state?}`. All segments are lowercase kebab-case, taken from the Figma property names:

| Figma | Token |
|---|---|
| Button · Type=Primary Subtle · State=Hover · fills | `--orbit-button-primary-subtle-background-hover` |
| Button · Size=Small · height | `--orbit-button-small-height` |
| InputField · Type=Error · field strokes | `--orbit-input-field-border-color-error` |
| Checkbox · State=Disabled · box fills | `--orbit-checkbox-box-background-disabled` |

Primitive names follow the Figma library: `--orbit-color-{group}-{shade}[-hover|-active]`, `--orbit-space-{step}`, `--orbit-radius-{step}`, `--orbit-text-{size}-{weight}-{font-size|line-height|font-weight}`, `--orbit-font-family-{base|fallback}`.

## 6. Promotion policy (primitive / semantic)

- Primitives are exactly the library variables and styles Figma binds. Nothing is promoted by grouping raw values.
- **DECISION:** an unbound component measurement (e.g. the Button label spacer of 4 / 4 / 8px, or icon sizes) stays a component token. It becomes a primitive only if a designer binds it to a library variable in Figma, and the next `tokens:apply` will then turn it into an alias automatically.
- New semantic roles need **(a)** use by at least two components and **(b)** designer confirmation, through a reviewed pull request recorded in [docs/change-log.md](../docs/change-log.md).

## 7. Extraction workflow

1. **Export (read-only):** in a duplicate of the Orbit file, select the component set on each page and run the *Design Data Exporter (read-only)* plugin, `../figma-export-plugin`. Save one JSON per page (the current ones are in `../doc/`). Or use the Figma MCP when the plan allows.
2. **Optional review view:** `pnpm tokens:extract <exports…>` writes `analysis/raw/figma-values.json`, a flattened per-variant listing of every layer.
3. **Apply:** `pnpm tokens:apply <exports…>` rebuilds `tokens/tokens.json`. The token → Figma node / layer / property map is code in `tokens/scripts/apply-figma-values.mjs`, so changing a mapping is a reviewable diff.
   - Bound properties become aliases of library primitives.
   - Missing values become `not-found`.
   - Layers missing from the export stay `unverified`.
4. **Build and check:** `pnpm tokens:build`, then `pnpm check`.
