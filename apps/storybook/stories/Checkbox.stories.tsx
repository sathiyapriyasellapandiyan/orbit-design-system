import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Checkbox } from '../../../src';
import { TokenStatus } from './TokenStatus';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          'Figma: Checkbox (component set `9:3221`) and Checkbox with text (`1:2969`).',
          '',
          '**Figma → React:** Selected=No/Yes → `checked` / `defaultChecked`, Selected=Indeterminate → `indeterminate`, State=Error → `hasError`, State=Disabled → `disabled`, State=Focus → real keyboard focus, Label / Description → `label` / `description`.',
          '',
          '**Accessibility:** a real `<input type="checkbox">` (Space toggles it); indeterminate is announced as "mixed"; the description is linked with `aria-describedby`; errors set `aria-invalid`.',
          '',
          'The minus glyph matches Figma exactly; the check glyph is a lookalike drawn to Figma\'s exact bounds (vector not exported). The **All States** story shows all 12 Figma variants (State × Selected) side by side.',
          '',
          '*Pending:* label and description text styles ("Checkbox with text" `1:2969` not exported yet), so text is unstyled and sits next to the box.'
        ].join('\n')
      }
    }
  },
  decorators: [
    Story => (
      <div>
        <TokenStatus prefix="component.checkbox" />
        <Story />
      </div>
    )
  ],
  args: { label: 'Label', onChange: fn() }
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = { args: { defaultChecked: true } };

export const Indeterminate: Story = { args: { indeterminate: true } };

export const WithDescription: Story = { args: { description: 'Additional information' } };

export const WithError: Story ={ args: { hasError: true } };

export const Disabled: Story = { args: { disabled: true } };

const gridLabel = { fontFamily: 'system-ui, sans-serif', fontSize: 12, color: '#555' } as const;
const STATES = ['Default', 'Focus', 'Error', 'Disabled'] as const;
const SELECTED = ['No', 'Yes', 'Indeterminate'] as const;

/**
 * All 12 Figma Checkbox variants (State × Selected), boxes only, laid out like the Figma component set.
 * Focus is shown without a keyboard by storybook-addon-pseudo-states, which applies the real
 * :focus-visible styles to the marked checkboxes.
 */
export const AllStates: Story = {
  parameters: {
    pseudo: { focusVisible: ['.demo-state-focus .orbit-checkbox__input'] },
    docs: { description: { story: 'Figma State (rows) × Selected (columns) — all 12 variants of `9:3221`.' } }
  },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '90px repeat(3, 110px)', rowGap: 20, alignItems: 'center' }}>
      <span />
      {SELECTED.map(s => (
        <span key={s} style={gridLabel}>Selected={s}</span>
      ))}
      {STATES.map(state => (
        <div key={state} style={{ display: 'contents' }}>
          <span style={gridLabel}>State={state}</span>
          {SELECTED.map(sel => (
            <div key={sel}>
              <Checkbox
                aria-label={`State ${state}, Selected ${sel}`}
                defaultChecked={sel === 'Yes'}
                indeterminate={sel === 'Indeterminate'}
                hasError={state === 'Error'}
                disabled={state === 'Disabled'}
                className={state === 'Focus' ? 'demo-state-focus' : undefined}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
};

export const SelectAllUsage: Story = {
  render: () => {
    const items = ['Seat', 'Baggage', 'Insurance'];
    const [selected, setSelected] = useState<string[]>(['Seat']);
    const all = selected.length === items.length;
    const some = selected.length > 0 && !all;
    return (
      <div style={{ display: 'grid', gap: 8 }}>
        <Checkbox
          label="Select all extras"
          checked={all}
          indeterminate={some}
          onChange={() => setSelected(all ? [] : items)}
        />
        <div style={{ display: 'grid', gap: 8, paddingLeft: 24 }}>
          {items.map(i => (
            <Checkbox
              key={i}
              label={i}
              checked={selected.includes(i)}
              onChange={e => setSelected(s => (e.target.checked ? [...s, i] : s.filter(x => x !== i)))}
            />
          ))}
        </div>
      </div>
    );
  }
};
