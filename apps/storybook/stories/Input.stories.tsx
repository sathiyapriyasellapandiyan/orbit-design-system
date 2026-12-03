import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Input } from '../../../src';
import { TokenStatus } from './TokenStatus';

/*
 * Figma's default Prefix / Suffix icon is "Placeholder": a rounded square inset 1.67 in a 20px box,
 * radius 3, filled with the icon colour (#252A31) at 20 % opacity.
 */
const PlaceholderIcon = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <rect x="1.667" y="1.667" width="16.667" height="16.667" rx="3" fill="currentColor" fillOpacity="0.2" />
  </svg>
);

/** Figma example width of the InputField variants. */
const FIGMA_WIDTH = 343;

const meta = {
  title: 'Components/Input',
  component: Input,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          'Offers users a simple input for a form. (Figma: InputField, component set `311:260`.)',
          '',
          '**Figma → React:** Type=Help → `help`, Type=Error → `error` (error wins if both are set), Label → `label`, Prefix/Suffix → `prefix`/`suffix`, Disabled → `disabled`, Focus → real focus.',
          '',
          '**As in Figma:** Help / Error add an icon before the label, and the message appears as a bubble **above the field only while it is focused** (variants `311:296`, `311:312`). Only the Help bubble has a close button; Escape hides either bubble until focus leaves and returns. Long labels stay on one line with "…". The **All States** story shows all 9 Figma variants side by side.',
          '',
          '**Accessibility:** the label is a real `<label for>`; the message is always linked with `aria-describedby`, so screen readers announce it even when the bubble is hidden; errors set `aria-invalid`; without a visible label pass `aria-label`.',
          '',
          '*Not in this phase:* InputField Inline (`311:353`), InputField Password (`311:434`), `_Validation` strength meter (`313:191`).'
        ].join('\n')
      }
    }
  },
  decorators: [
    (Story, context) => (
      <div style={{ maxWidth: context.parameters.gridLayout ? 'none' : FIGMA_WIDTH }}>
        <TokenStatus prefix="component.input" />
        {/* room above the field for the message bubble */}
        <div style={{ paddingTop: 48 }}>
          <Story />
        </div>
      </div>
    )
  ],
  argTypes: {
    prefix: { control: false },
    suffix: { control: false }
  },
  args: { label: 'Label', placeholder: 'Placeholder', onChange: fn() }
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Help: Story = { args: { help: 'Help message' } };

export const HelpFocused: Story = {
  args: { help: 'Help message', autoFocus: true },
  parameters: { docs: { description: { story: 'Figma Type=Help, Focus=True (`311:296`): the bubble appears above the field.' } } }
};

export const WithError: Story = { args: { error: 'Error message' } };

export const ErrorFocused: Story = {
  args: { error: 'Error message', autoFocus: true },
  parameters: { docs: { description: { story: 'Figma Type=Error, Focus=True (`311:312`).' } } }
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Cannot edit' } };

export const WithPrefixAndSuffix: Story = {
  args: { prefix: <PlaceholderIcon />, suffix: <PlaceholderIcon /> },
  parameters: { docs: { description: { story: 'Figma Prefix / Suffix with their default "Placeholder" icon (20px, icon colour #252A31).' } } }
};

export const LongLabel: Story = {
  args: { label: 'A very long label that does not fit on one line inside the field width', help: 'Help message' },
  parameters: { docs: { description: { story: 'Figma truncates the label to one line with "…" (text truncation: ending).' } } }
};

export const WithoutVisibleLabel: Story = {
  args: { label: undefined, 'aria-label': 'Search destinations', placeholder: 'Search' },
  parameters: { docs: { description: { story: 'Figma Label=false. A hidden accessible name is still required.' } } }
};

const gridLabel = { fontFamily: 'system-ui, sans-serif', fontSize: 12, color: '#555' } as const;
const TYPES = [
  { key: 'default', label: 'Type=Default', props: {} },
  { key: 'help', label: 'Type=Help', props: { help: 'Help message' } },
  { key: 'error', label: 'Type=Error', props: { error: 'Error message' } }
] as const;
const ROWS = [
  { key: 'none', label: 'Focus=False' },
  { key: 'focus', label: 'Focus=True' },
  { key: 'disabled', label: 'Disabled=True' }
] as const;

/**
 * All 9 Figma InputField variants (Type × Focus / Disabled) side by side, like the Figma component set.
 * Focus is shown without a mouse by storybook-addon-pseudo-states, which applies the real
 * :focus-within styles (blue border, message bubble) to the marked fields.
 */
export const AllStates: Story = {
  parameters: {
    gridLayout: true,
    pseudo: { focusWithin: ['.demo-state-focus', '.demo-state-focus .orbit-input__field'] },
    docs: { description: { story: 'Figma Type (columns) × Focus / Disabled (rows). Values: "Text" as typed value; disabled variants show the placeholder, as in Figma.' } }
  },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: `110px repeat(3, ${FIGMA_WIDTH}px)`, columnGap: 24, rowGap: 72, alignItems: 'end' }}>
      <span />
      {TYPES.map(t => (
        <span key={t.key} style={gridLabel}>{t.label}</span>
      ))}
      {ROWS.map(row => (
        <div key={row.key} style={{ display: 'contents' }}>
          <span style={{ ...gridLabel, alignSelf: 'center' }}>{row.label}</span>
          {TYPES.map(t => (
            <Input
              key={t.key}
              label="Label"
              {...t.props}
              disabled={row.key === 'disabled'}
              {...(row.key === 'disabled' ? { placeholder: 'Text' } : { defaultValue: 'Text' })}
              className={row.key === 'focus' ? 'demo-state-focus' : undefined}
            />
          ))}
        </div>
      ))}
    </div>
  )
};

/* ------------------------------------------------------------------------------------------
 * InputField Inline (Figma 311:353): labelPosition="inline"
 * ---------------------------------------------------------------------------------------- */

export const Inline: Story = {
  args: { labelPosition: 'inline', label: 'Label', placeholder: 'Text' },
  parameters: { docs: { description: { story: 'Figma InputField Inline (`311:353`): the label sits inside the field, before the value (16/20 Medium, Ink Normal), 12px from it.' } } }
};

/** All 9 Figma InputField Inline variants side by side (focus via storybook-addon-pseudo-states). */
export const InlineAllStates: Story = {
  parameters: {
    gridLayout: true,
    pseudo: { focusWithin: ['.demo-state-focus', '.demo-state-focus .orbit-input__field'] },
    docs: { description: { story: 'Figma InputField Inline: Type (columns) × Focus / Disabled (rows). The bubble overlaps the top of the field and points at the inline label, as in Figma.' } }
  },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: `110px repeat(3, ${FIGMA_WIDTH}px)`, columnGap: 24, rowGap: 56, alignItems: 'center' }}>
      <span />
      {TYPES.map(t => (
        <span key={t.key} style={gridLabel}>{t.label}</span>
      ))}
      {ROWS.map(row => (
        <div key={row.key} style={{ display: 'contents' }}>
          <span style={gridLabel}>{row.label}</span>
          {TYPES.map(t => (
            <Input
              key={t.key}
              labelPosition="inline"
              label="Label"
              {...t.props}
              disabled={row.key === 'disabled'}
              {...(row.key === 'disabled' ? { placeholder: 'Text' } : { defaultValue: 'Text' })}
              className={row.key === 'focus' ? 'demo-state-focus' : undefined}
            />
          ))}
        </div>
      ))}
    </div>
  )
};
