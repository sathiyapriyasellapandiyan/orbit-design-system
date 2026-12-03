import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Input } from './Input';
import { seriousViolations } from '../../../tests/axe';
import { orbitVarsUsedIn, tokenCssVars } from '../../../tests/cssTokens';

describe('Input', () => {
  it('renders a labelled text input (Figma Type=Default)', () => {
    render(<Input label="Email" placeholder="you@example.com" />);
    const input = screen.getByLabelText('Email');
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAttribute('placeholder', 'you@example.com');
    expect(input.closest('.orbit-input')).toHaveAttribute('data-type', 'default');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('shows a help message linked by aria-describedby (Figma Type=Help)', () => {
    render(<Input label="Name" help="As written in your passport" />);
    const input = screen.getByLabelText('Name');
    expect(input).toHaveAccessibleDescription('As written in your passport');
    expect(input.closest('.orbit-input')).toHaveAttribute('data-type', 'help');
  });

  it('shows an error, marks the field invalid, and prefers error over help (Figma Type=Error)', () => {
    render(<Input label="Name" help="Help text" error="Name is required" />);
    const input = screen.getByLabelText('Name');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Name is required');
    expect(screen.queryByText('Help text')).not.toBeInTheDocument();
  });

  it('keeps an existing aria-describedby and adds the message id', () => {
    render(
      <>
        <span id="extra">Extra</span>
        <Input label="City" help="Departure city" aria-describedby="extra" />
      </>
    );
    expect(screen.getByLabelText('City')).toHaveAccessibleDescription('Extra Departure city');
  });

  it('accepts typing and calls onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input label="City" onChange={onChange} />);
    await user.type(screen.getByLabelText('City'), 'Prague');
    expect(screen.getByLabelText('City')).toHaveValue('Prague');
    expect(onChange).toHaveBeenCalledTimes(6);
  });

  it('cannot be edited or focused when disabled (Figma Disabled=True)', async () => {
    const user = userEvent.setup();
    render(<Input label="City" disabled />);
    const input = screen.getByLabelText('City');
    expect(input).toBeDisabled();
    await user.type(input, 'x');
    expect(input).toHaveValue('');
    expect(input.closest('.orbit-input')).toHaveClass('orbit-input--disabled');
  });

  it('renders prefix and suffix as decorative', () => {
    render(<Input label="Price" prefix={<span data-testid="pre">€</span>} suffix={<span data-testid="suf">i</span>} />);
    expect(screen.getByTestId('pre').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('suf').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('supports no visible label with aria-label, and warns without one', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Input aria-label="Search" />);
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
    render(<Input />);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'));
    warn.mockRestore();
  });

  it('shows the Figma help / error icon before the label', () => {
    const { container, rerender } = render(<Input label="Name" />);
    expect(container.querySelector('.orbit-input__label-icon')).toBeNull();
    rerender(<Input label="Name" help="Help" />);
    expect(container.querySelector('.orbit-input--help .orbit-input__label-icon')).not.toBeNull();
    rerender(<Input label="Name" error="Error" />);
    expect(container.querySelector('.orbit-input--error .orbit-input__label-icon')).not.toBeNull();
  });

  it('places the message in a bubble that the close button and Escape dismiss until focus returns', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Input label="Name" help="Use your passport name" />
        <button type="button">Elsewhere</button>
      </>
    );
    const input = screen.getByLabelText('Name');
    const bubble = document.getElementById(input.getAttribute('aria-describedby')!)!;
    expect(bubble).toHaveClass('orbit-input__message');
    expect(bubble).not.toHaveAttribute('data-dismissed');

    await user.click(input);
    await user.click(screen.getByRole('button', { name: 'Close message' }));
    expect(bubble).toHaveAttribute('data-dismissed');
    expect(input).toHaveFocus();
    // still described for screen readers even when dismissed
    expect(input).toHaveAccessibleDescription('Use your passport name');

    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(bubble).not.toHaveAttribute('data-dismissed');

    await user.click(input);
    await user.keyboard('{Escape}');
    expect(bubble).toHaveAttribute('data-dismissed');
  });

  it('has a close button only in the Help bubble, as in Figma', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Input label="Name" error="Name is required" />);
    // { hidden: true } also searches the bubble while it is hidden (it only shows on focus)
    expect(screen.queryByRole('button', { name: 'Close message', hidden: true })).not.toBeInTheDocument();
    // Escape still hides the error bubble
    const input = screen.getByLabelText('Name');
    const bubble = document.getElementById(input.getAttribute('aria-describedby')!)!;
    await user.click(input);
    await user.keyboard('{Escape}');
    expect(bubble).toHaveAttribute('data-dismissed');
    rerender(<Input label="Name" help="Help text" />);
    expect(screen.getByRole('button', { name: 'Close message', hidden: true })).toBeInTheDocument();
  });

  it('keeps the label on one line with an ellipsis (Figma truncation: ending)', () => {
    const css = readFileSync(resolve(__dirname, 'Input.css'), 'utf8');
    const rule = css.match(/\.orbit-input__label \{([^}]*)\}/)?.[1] ?? '';
    expect(rule).toMatch(/white-space: nowrap/);
    expect(rule).toMatch(/text-overflow: ellipsis/);
    expect(rule).toMatch(/overflow: hidden/);
    expect(rule).toMatch(/min-width: 0/);
  });

  it('forwards refs to the native input', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} label="Code" />);
    expect(ref.current).toBe(screen.getByLabelText('Code'));
  });

  it('has no serious accessibility violations', async () => {
    const { container } = render(
      <div>
        <Input label="Default" />
        <Input label="Help" help="Help message" />
        <Input label="Error" error="Error message" />
        <Input label="Disabled" disabled />
      </div>
    );
    expect(await seriousViolations(container)).toEqual([]);
  });

  it('styles only through Orbit tokens that exist in tokens.json', () => {
    const used = orbitVarsUsedIn('src/components/Input/Input.css');
    const defined = tokenCssVars();
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter(v => !defined.has(v))).toEqual([]);
  });
});
