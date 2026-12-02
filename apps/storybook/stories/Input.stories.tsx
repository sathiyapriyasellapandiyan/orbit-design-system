import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Input } from '../../../src';
import { TokenStatus } from './TokenStatus';

const DemoIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);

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
          '**As in Figma:** Help / Error add an icon before the label, and the message appears as a bubble **above the field only while it is focused** (variants `311:296`, `311:312`). The bubble close button (or Escape) hides it until focus leaves and returns.',
          '',
          '**Accessibility:** the label is a real `<label for>`; the message is always linked with `aria-describedby`, so screen readers announce it even when the bubble is hidden; errors set `aria-invalid`; without a visible label pass `aria-label`.',
          '',
          '*Not in this phase:* InputField Inline (`311:353`), InputField Password (`311:434`), `_Validation` strength meter (`313:191`).'
        ].join('\n')
      }
    }
  },
  decorators: [
    Story => (
      <div style={{ maxWidth: 360 }}>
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

export const WithPrefixAndSuffix: Story = { args: { prefix: <DemoIcon />, suffix: <DemoIcon /> } };

export const WithoutVisibleLabel: Story = {
  args: { label: undefined, 'aria-label': 'Search destinations', placeholder: 'Search' },
  parameters: { docs: { description: { story: 'Figma Label=false. A hidden accessible name is still required.' } } }
};

export const AllStates: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 56 }}>
      <Input label="Default" placeholder="Placeholder" />
      <Input label="Help" help="Help message" />
      <Input label="Error" error="Error message" />
      <Input label="Disabled" disabled defaultValue="Value" />
      <p style={{ margin: 0, fontFamily: 'system-ui', fontSize: 13 }}>Click or Tab into a field to see Figma Focus=True.</p>
    </div>
  )
};
