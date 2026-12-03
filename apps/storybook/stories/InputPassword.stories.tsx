import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { InputPassword, PASSWORD_STRENGTHS, type PasswordStrength } from '../../../src';
import { TokenStatus } from './TokenStatus';

/** Figma example width of the InputField variants. */
const FIGMA_WIDTH = 343;

const meta = {
  title: 'Components/InputPassword',
  component: InputPassword,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          'Figma: InputField Password (`311:434`) and the _Validation strength meter (`313:191`). Built on **Input**, so label, field, help / error bubble and accessibility are identical.',
          '',
          '**Adds:** a show / hide button at the end of the field (Figma Suffix "Visibility") and an optional strength meter below it (Weak / Medium / Strong).',
          '',
          '**Decisions:** the meter appears only when you pass `strength` (the app decides the level). Figma has no "visibility off" icon, so the same eye is used in both states, and screen readers hear "Show password" / "Hide password". The eye is a lookalike drawn to Figma\'s glyph bounds.',
          '',
          '**Accessibility:** the button is a real `<button>` reachable with Tab; the level is linked to the field and announced when it changes.'
        ].join('\n')
      }
    }
  },
  decorators: [
    (Story, context) => (
      <div style={{ maxWidth: context.parameters.gridLayout ? 'none' : FIGMA_WIDTH }}>
        <TokenStatus prefix="component.input" />
        <div style={{ paddingTop: 48 }}>
          <Story />
        </div>
      </div>
    )
  ],
  argTypes: {
    strength: { control: 'inline-radio', options: [undefined, ...PASSWORD_STRENGTHS] },
    prefix: { control: false }
  },
  args: { label: 'Label', placeholder: 'Password', onChange: fn() }
} satisfies Meta<typeof InputPassword>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithStrength: Story = {
  args: { strength: 'medium', defaultValue: 'orbit-2026' },
  parameters: { docs: { description: { story: 'Figma shows the meter at Level=Medium in every Password variant.' } } }
};

export const StrengthLevels: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 64 }}>
      {PASSWORD_STRENGTHS.map(level => (
        <InputPassword key={level} {...args} label={`Strength: ${level}`} strength={level} defaultValue="password" />
      ))}
    </div>
  ),
  parameters: { docs: { description: { story: 'Figma _Validation Level = Weak (22%, Red), Medium (53%, Orange), Strong (100%, Green).' } } }
};

export const Visible: Story = {
  args: { defaultVisible: true, defaultValue: 'orbit-2026' },
  parameters: { docs: { description: { story: 'Password shown as text; the button now says "Hide password".' } } }
};

export const LiveStrengthExample: Story = {
  render: () => {
    // Example only: a real app uses its own password rules.
    const [value, setValue] = useState('');
    const level: PasswordStrength | undefined = value.length === 0 ? undefined : value.length < 8 ? 'weak' : value.length < 12 ? 'medium' : 'strong';
    return <InputPassword label="New password" help="At least 8 characters" value={value} onChange={e => setValue(e.target.value)} strength={level} autoComplete="new-password" />;
  },
  parameters: { docs: { description: { story: 'Usage example: the app computes the level (here simply by length) and passes it in.' } } }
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

/** All 9 Figma Password variants (each shows the meter at Medium, as in Figma). */
export const AllStates: Story = {
  parameters: {
    gridLayout: true,
    pseudo: { focusWithin: ['.demo-state-focus .orbit-input', '.demo-state-focus .orbit-input__field'] },
    docs: { description: { story: 'Figma InputField Password: Type (columns) × Focus / Disabled (rows).' } }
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
            <InputPassword
              key={t.key}
              label="Label"
              {...t.props}
              strength="medium"
              disabled={row.key === 'disabled'}
              {...(row.key === 'disabled' ? { placeholder: '• • • • • • • •' } : { defaultValue: 'password' })}
              className={row.key === 'focus' ? 'demo-state-focus' : undefined}
            />
          ))}
        </div>
      ))}
    </div>
  )
};
