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
          'The check and dash glyphs are placeholders (DECISION) until the Figma icons are exported.'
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

export const AllStates: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, max-content)', gap: 16 }}>
      {(['Default', 'Error', 'Disabled'] as const).flatMap(state => [
        <Checkbox key={state + 'no'} label={`${state} / No`} hasError={state === 'Error'} disabled={state === 'Disabled'} />,
        <Checkbox key={state + 'yes'} label={`${state} / Yes`} defaultChecked hasError={state === 'Error'} disabled={state === 'Disabled'} />,
        <Checkbox key={state + 'mixed'} label={`${state} / Indeterminate`} indeterminate hasError={state === 'Error'} disabled={state === 'Disabled'} />
      ])}
    </div>
  ),
  parameters: { docs: { description: { story: 'Figma State × Selected (Focus: Tab to a checkbox).' } } }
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
