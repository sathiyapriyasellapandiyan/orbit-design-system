import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button, BUTTON_SIZES, BUTTON_VARIANTS } from '../../../src';
import { TokenStatus } from './TokenStatus';

/** Neutral demo glyph. The real Orbit icons are INSTANCE_SWAP slots in Figma and are not part of this phase. */
const DemoIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);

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
          'Figma State Hover / Active are real `:hover` / `:active` states — hover or press the button to see them.',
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
  args: { iconLeft: <DemoIcon />, iconRight: <DemoIcon />, children: 'Continue' }
};

export const IconOnly: Story = {
  args: { children: undefined, icon: <DemoIcon />, 'aria-label': 'Search' },
  parameters: { docs: { description: { story: 'Figma IconOnly=True. Always give an `aria-label`.' } } }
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
