import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button, BUTTON_SIZES, BUTTON_VARIANTS } from '../../../src';
import { TokenStatus } from './TokenStatus';

/*
 * Demo icons that copy Figma's default icon slots (the real Orbit icon set is not part of this phase).
 * Geometry is taken from the Figma export, expressed in a 20 × 20 box (Size=Normal):
 *  - "Placeholder" (IconLeft / IconOnly default): rounded square inset 1.67, 16.67 × 16.67, radius 3,
 *    text colour at 20 % opacity.
 *  - "Chevron forward" (IconRight default): glyph bounds x 6.5, y 4.42, 7 × 11.16. The exact vector
 *    path was not exported, so this is a lookalike drawn to the same bounds.
 * Both use currentColor, so they take the Button's text colour exactly as Figma does.
 */
const PlaceholderIcon = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <rect x="1.667" y="1.667" width="16.667" height="16.667" rx="3" fill="currentColor" fillOpacity="0.2" />
  </svg>
);
const ChevronForwardIcon = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M7.5 5.42 12.5 10l-5 4.58" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Figma State variants plus the two code-only states, for the All states grid. */
const STATE_COLUMNS = [
  { key: 'none', label: 'None', figma: true },
  { key: 'hover', label: 'Hover', figma: true },
  { key: 'active', label: 'Active', figma: true },
  { key: 'focus', label: 'Focus*', figma: false },
  { key: 'disabled', label: 'Disabled*', figma: false }
] as const;

const gridLabel = { fontFamily: 'system-ui, sans-serif', fontSize: 12, color: '#555' } as const;

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          'Displays a single important action a user can take. (Figma: Button, component set `92:1340`.)',
          '',
          '**Figma → React:** Type → `variant`, Size → `size`, Label → `children`, IconLeft/IconRight → `iconLeft`/`iconRight`, IconOnly → `icon` without children.',
          'Figma State Hover / Active are real `:hover` / `:active` states. The **All States** story shows every Type × State side by side, like the Figma component set.',
          '',
          '**Accessibility:** native `<button>`; defaults to `type="button"`; icons are hidden from screen readers; icon-only buttons need `aria-label`; keyboard focus shows a focus ring (DECISION — Figma has no Button focus design).'
        ].join('\n')
      }
    }
  },
  decorators: [
    Story => (
      <div>
        <TokenStatus prefix="component.button" />
        <Story />
      </div>
    )
  ],
  argTypes: {
    variant: { control: 'select', options: BUTTON_VARIANTS },
    size: { control: 'inline-radio', options: BUTTON_SIZES },
    disabled: { control: 'boolean', description: 'Native disabled attribute. DECISION: Figma has no disabled Button design.' },
    iconLeft: { control: false },
    iconRight: { control: false },
    icon: { control: false }
  },
  args: { children: 'Label', variant: 'primary', size: 'normal', onClick: fn() }
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: args => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {BUTTON_VARIANTS.map(v => (
        <Button key={v} {...args} variant={v}>{v}</Button>
      ))}
    </div>
  )
};

export const Sizes: Story = {
  render: args => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      {BUTTON_SIZES.map(s => (
        <Button key={s} {...args} size={s}>{s}</Button>
      ))}
    </div>
  )
};

export const WithIcons: Story = {
  args: { iconLeft: <PlaceholderIcon />, iconRight: <ChevronForwardIcon />, children: 'Continue' },
  parameters: { docs: { description: { story: 'Figma IconLeft = "Placeholder", IconRight = "Chevron forward" (the Figma defaults). 8px between icon and label in every size.' } } }
};

export const IconOnly: Story = {
  args: { children: undefined, icon: <PlaceholderIcon />, 'aria-label': 'Search' },
  parameters: { docs: { description: { story: 'Figma IconOnly=True (default icon "Placeholder"). Always give an `aria-label`.' } } }
};

/**
 * Every Figma Type × State in one view, like the Figma component set — no mouse needed.
 * Hover / Active / Focus are shown with storybook-addon-pseudo-states, which applies the real
 * :hover / :active / :focus-visible styles to the marked buttons. Use the Size control to switch size.
 */
export const AllStates: Story = {
  parameters: {
    pseudo: {
      hover: ['.demo-state-hover'],
      active: ['.demo-state-active'],
      focusVisible: ['.demo-state-focus']
    },
    docs: {
      description: {
        story:
          'Figma Type (rows) × State (columns) for the selected Size, with and without icons. ' +
          '**None / Hover / Active** are Figma variants. **Focus\\*** and **Disabled\\*** are not designed in Figma: they show the implementation decisions (Blue Normal focus ring; native disabled with no colour change).'
      }
    }
  },
  render: args => (
    <div style={{ display: 'grid', gridTemplateColumns: `140px repeat(${STATE_COLUMNS.length}, max-content)`, gap: 16, alignItems: 'center' }}>
      <span />
      {STATE_COLUMNS.map(c => (
        <span key={c.key} style={gridLabel}>{c.label}</span>
      ))}
      {[...BUTTON_VARIANTS.map(v => ({ variant: v, iconOnly: false })), ...BUTTON_VARIANTS.map(v => ({ variant: v, iconOnly: true }))].map(row => (
        <div key={row.variant + row.iconOnly} style={{ display: 'contents' }}>
          <span style={gridLabel}>{row.variant}{row.iconOnly ? ' · icon only' : ''}</span>
          {STATE_COLUMNS.map(c => (
            <div key={c.key}>
              {row.iconOnly ? (
                <Button
                  size={args.size}
                  variant={row.variant}
                  icon={<PlaceholderIcon />}
                  aria-label={`${row.variant} ${c.label}`}
                  disabled={c.key === 'disabled'}
                  className={c.key === 'none' || c.key === 'disabled' ? undefined : `demo-state-${c.key}`}
                />
              ) : (
                <Button
                  size={args.size}
                  variant={row.variant}
                  disabled={c.key === 'disabled'}
                  className={c.key === 'none' || c.key === 'disabled' ? undefined : `demo-state-${c.key}`}
                >
                  Label
                </Button>
              )}
            </div>
          ))}
        </div>
      ))}
      <span style={{ ...gridLabel, gridColumn: '1 / -1' }}>* Not designed in Figma — implementation decision.</span>
    </div>
  )
};

export const InteractionStates: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 8 }}>
      <p style={{ margin: 0, fontFamily: 'system-ui', fontSize: 13 }}>
        Hover, press and Tab to each button to see Figma states None / Hover / Active and the keyboard focus ring.
      </p>
      <div style={{ display: 'flex', gap: 12 }}>
        <Button {...args}>Hover me</Button>
        <Button {...args}>Press me</Button>
        <Button {...args} disabled>Disabled (native)</Button>
      </div>
    </div>
  )
};

export const UsageInAForm: Story = {
  render: () => (
    <form onSubmit={e => e.preventDefault()} style={{ display: 'flex', gap: 12 }}>
      <Button type="submit">Book now</Button>
      <Button variant="secondary" type="reset">Reset</Button>
      <Button variant="critical">Cancel booking</Button>
    </form>
  )
};
