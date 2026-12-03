import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { InputPassword, PASSWORD_STRENGTHS } from './InputPassword';
import { seriousViolations } from '../../../tests/axe';
import { orbitVarsUsedIn, tokenCssVars } from '../../../tests/cssTokens';

describe('InputPassword (Figma InputField Password 311:434)', () => {
  it('renders a labelled password field with a show / hide button', () => {
    render(<InputPassword label="Password" />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Show password' })).toBeInTheDocument();
  });

  it('toggles visibility with the button and keeps focus in the field', async () => {
    const user = userEvent.setup();
    render(<InputPassword label="Password" defaultValue="secret" />);
    const input = screen.getByLabelText('Password');
    await user.click(input);
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('can be toggled from the keyboard', async () => {
    const user = userEvent.setup();
    render(<InputPassword label="Password" />);
    await user.tab();
    expect(screen.getByLabelText('Password')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
  });

  it('disables the button when the field is disabled', () => {
    render(<InputPassword label="Password" disabled />);
    expect(screen.getByLabelText('Password')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Show password' })).toBeDisabled();
  });

  it('shows the strength meter only when a level is given', () => {
    const { container, rerender } = render(<InputPassword label="Password" />);
    expect(container.querySelector('.orbit-password-strength')).toBeNull();
    for (const level of PASSWORD_STRENGTHS) {
      rerender(<InputPassword label="Password" strength={level} />);
      const meter = container.querySelector('.orbit-password-strength')!;
      expect(meter).toHaveClass(`orbit-password-strength--${level}`);
    }
    expect(screen.getByText('Strong')).toHaveAttribute('aria-live', 'polite');
  });

  it('links the strength level and the help text to the field', () => {
    render(<InputPassword label="Password" help="At least 8 characters" strength="medium" />);
    const input = screen.getByLabelText('Password');
    // Input lists descriptions passed from outside (the meter) before its own help text.
    expect(input).toHaveAccessibleDescription(expect.stringContaining('At least 8 characters'));
    expect(input).toHaveAccessibleDescription(expect.stringContaining('Medium'));
  });

  it('accepts custom strength labels (translations)', () => {
    render(<InputPassword label="Heslo" strength="weak" strengthLabels={{ weak: 'Slabé' }} />);
    expect(screen.getByText('Slabé')).toBeInTheDocument();
  });

  it('keeps Input behaviour: error, aria-invalid, ref, extra props', () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    render(<InputPassword ref={ref} label="Password" error="Too short" autoComplete="new-password" onChange={onChange} />);
    const input = screen.getByLabelText('Password');
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('autocomplete', 'new-password');
  });

  it('has no serious accessibility violations', async () => {
    const { container } = render(
      <div>
        <InputPassword label="Default" />
        <InputPassword label="Help" help="Help message" strength="weak" />
        <InputPassword label="Error" error="Error message" strength="strong" />
        <InputPassword label="Disabled" disabled />
      </div>
    );
    expect(await seriousViolations(container)).toEqual([]);
  });

  it('styles only through Orbit tokens that exist in tokens.json', () => {
    const used = orbitVarsUsedIn('src/components/InputPassword/InputPassword.css');
    const defined = tokenCssVars();
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter(v => !defined.has(v))).toEqual([]);
    for (const l of PASSWORD_STRENGTHS) {
      expect(used).toContain(`--orbit-input-strength-${l}-color`);
      expect(used).toContain(`--orbit-input-strength-${l}-fill-width`);
    }
  });
});
