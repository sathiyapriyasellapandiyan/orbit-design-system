# Components

Three components, each matched to its Orbit Figma component set. All styling comes from `--orbit-*` tokens, so load the tokens once in your app:

```tsx
import '@orbit-ds/tokens/tokens.css';
import { Button, Input, Checkbox } from '@orbit-ds/react';
```

Every component:
- renders a **native HTML element** and passes through that element's normal attributes (`id`, `name`, `onClick`, `aria-*`, …)
- **forwards its `ref`** to that element
- warns in development if it would have no accessible name

Live examples: run `pnpm storybook`. Figma comparison: [docs/figma-comparison-report.md](docs/figma-comparison-report.md).

---

## Button

Displays a single important action. Figma: **Button** component set `92:1340`.

### Props

| Prop | Type | Default | Figma property |
|---|---|---|---|
| `variant` | `'primary' \| 'primarySubtle' \| 'secondary' \| 'critical' \| 'criticalSubtle' \| 'white'` | `'primary'` | Type |
| `size` | `'small' \| 'normal' \| 'large'` | `'normal'` | Size |
| `children` | `ReactNode` | — | Label |
| `iconLeft` | `ReactNode` | — | IconLeft + ↳ IconLeft instance |
| `iconRight` | `ReactNode` | — | IconRight + ↳ IconRight instance |
| `icon` | `ReactNode` | — | IconOnly=True + ↳ Icon instance (use without `children`) |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | — (native) |
| `disabled` | `boolean` | `false` | — (native; not designed in Figma) |
| …rest | all `<button>` attributes | | |

The option lists are exported as `BUTTON_VARIANTS` and `BUTTON_SIZES`.

### Variants and sizes

| `size` | Height | Padding | Corner radius | Text | Icon |
|---|---|---|---|---|---|
| `small` | 32px | 8px | 8px | 13/16, 500 | 16px |
| `normal` | 44px | 12px | 8px | 15/20, 500 | 20px |
| `large` | 56px | 16px | 12px | 16/24, 500 | 24px |

There are 8px between an icon and the label in every size. Icon-only Buttons are square (32 / 44 / 56).

### States

| State | How it's triggered | Source |
|---|---|---|
| None / Hover / Active | mouse over / pressed (`:hover`, `:active`) | Figma State |
| Focus | keyboard focus (`:focus-visible`): 2px Blue Normal ring | Decision (not in Figma) |
| Disabled | `disabled` prop: not clickable, not focusable; no colour change | Decision (not in Figma) |

### Examples

```tsx
<Button>Book flight</Button>
<Button variant="secondary" size="small">Cancel</Button>
<Button variant="critical" iconLeft={<TrashIcon />}>Delete booking</Button>
<Button icon={<SearchIcon />} aria-label="Search" />
<Button type="submit" variant="primary" size="large">Pay now</Button>
```

### Accessibility
- Enter and Space activate it.
- Icons are hidden from screen readers.
- **Icon-only buttons need `aria-label`.** A development warning appears without it.
- Known limitation: white text on the Primary colour is 4.02:1 (from Figma).

---

## Input

A text field with an optional label, help or error message, and prefix / suffix. Figma: **InputField** component set `311:260`.

### Props

| Prop | Type | Default | Figma property |
|---|---|---|---|
| `label` | `ReactNode` | — | Label + ↳ Text |
| `help` | `ReactNode` | — | Type=Help + Help message |
| `error` | `ReactNode` | — | Type=Error + Error message (wins over `help`) |
| `prefix` | `ReactNode` | — | Prefix + ↳ Prefix instance (decorative) |
| `suffix` | `ReactNode` | — | Suffix + ↳ Suffix instance (decorative) |
| `disabled` | `boolean` | `false` | Disabled |
| `closeLabel` | `string` | `'Close message'` | — (accessible name of the Help bubble's close button) |
| `placeholder`, `value`, `defaultValue`, `onChange`, `type`, `name`, … | native `<input>` attributes | | |

### States

| State | Look (from Figma) |
|---|---|
| Default | White field, Cloud Dark border, 44px tall |
| Help (`help`) | Info icon before the label (Blue Normal), blue border |
| Error (`error`) | Alert icon before the label (Red Normal), red border, `aria-invalid="true"` |
| Focus | Blue border (red stays for errors). **The help / error message appears as a coloured bubble above the field** |
| Disabled | Cloud Normal background, Cloud Dark border (red stays for errors), text in Ink Light |

**Message bubble:** shown only while the field has focus. As in Figma, only the **Help** bubble has a close button (×); **Escape** hides either bubble until focus leaves the field and comes back. Screen readers always get the message through `aria-describedby`, even when the bubble is hidden.

### Examples

```tsx
<Input label="Email" placeholder="you@example.com" />
<Input label="Passport number" help="As printed on your passport" />
<Input label="Name" error="Name is required" />
<Input label="Price" prefix={<EuroIcon />} />
<Input aria-label="Search destinations" placeholder="Search" />
<Input label="Booking reference" disabled defaultValue="ABC123" />
```

### Accessibility
- The label is a real `<label for>`.
- The message is linked with `aria-describedby`; errors set `aria-invalid`.
- Without a visible label, pass `aria-label`.

---

## Checkbox

A native checkbox with optional label and description. Figma: **Checkbox** set `9:3221` and **Checkbox with text** `1:2969`.

### Props

| Prop | Type | Default | Figma property |
|---|---|---|---|
| `label` | `ReactNode` | — | Label |
| `description` | `ReactNode` | — | Description + Show description |
| `checked` / `defaultChecked` | `boolean` | — | Selected = Yes / No |
| `indeterminate` | `boolean` | `false` | Selected = Indeterminate |
| `hasError` | `boolean` | `false` | State = Error |
| `disabled` | `boolean` | `false` | State = Disabled |
| `onChange`, `name`, `value`, … | native checkbox attributes | | |

### States (all 12 Figma combinations)

| | Not selected | Selected | Indeterminate |
|---|---|---|---|
| Default | No fill (transparent), Cloud Dark border | Blue fill, white check | Blue fill, white minus |
| Focus (keyboard) | + blue border, 2px Blue Light ring | + 2px Blue Light ring | + 2px Blue Light ring |
| Error (`hasError`) | Red border, 2px Red Light ring | Blue fill, red border, ring | Blue fill, red border, ring |
| Disabled | Cloud Normal box, Cloud Dark border | Cloud Dark fill, light check | Cloud Dark fill, light minus |

The box is 20px inside a 24px control, with 6px corners.

### Examples

```tsx
<Checkbox label="Add travel insurance" />
<Checkbox label="Newsletter" description="One email a week" defaultChecked />
<Checkbox label="Accept terms" hasError />
<Checkbox label="Select all" checked={all} indeterminate={some} onChange={toggleAll} />
```

### Accessibility
- Space toggles it, and clicking the label toggles it.
- `indeterminate` is announced as "mixed".
- The name comes from the label only; the description is linked with `aria-describedby`.
- `hasError` sets `aria-invalid`.

### Known limitation
The **label and description text styles are not yet verified** from Figma: the text is unstyled and sits directly next to the box.
