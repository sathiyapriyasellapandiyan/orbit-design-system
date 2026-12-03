import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { Checkbox } from './Checkbox';
import { seriousViolations } from '../../../tests/axe';
import { orbitVarsUsedIn, tokenCssVars } from '../../../tests/cssTokens';

describe('Checkbox', () => {
  it('renders a native checkbox named by its label (Figma Selected=No)', () => {
    render(<Checkbox label="Add travel insurance" />);
    const cb = screen.getByRole('checkbox', { name: 'Add travel insurance' });
    expect(cb).toHaveAttribute('type', 'checkbox');
    expect(cb).not.toBeChecked();
  });

  it('toggles on click and with the Space key (uncontrolled)', async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Accept" />);
    const cb = screen.getByRole('checkbox');
    await user.click(cb);
    expect(cb).toBeChecked();
    await user.keyboard(' ');
    expect(cb).not.toBeChecked();
  });

  it('toggles when the label text is clicked', async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Accept terms" />);
    await user.click(screen.getByText('Accept terms'));
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('works as a controlled component (Figma Selected=Yes)', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [checked, setChecked] = useState(true);
      return <Checkbox label="Controlled" checked={checked} onChange={e => setChecked(e.target.checked)} />;
    }
    render(<Controlled />);
    const cb = screen.getByRole('checkbox');
    expect(cb).toBeChecked();
    await user.click(cb);
    expect(cb).not.toBeChecked();
  });

  it('exposes the indeterminate (mixed) state (Figma Selected=Indeterminate)', () => {
    const { rerender } = render(<Checkbox label="All" indeterminate />);
    const cb = screen.getByRole('checkbox') as HTMLInputElement;
    expect(cb.indeterminate).toBe(true);
    expect(cb).toBePartiallyChecked();
    rerender(<Checkbox label="All" indeterminate={false} />);
    expect(cb.indeterminate).toBe(false);
  });

  it('marks the error state as invalid (Figma State=Error)', () => {
    render(<Checkbox label="Required" hasError />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('cannot be toggled when disabled (Figma State=Disabled)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label="Disabled" disabled onChange={onChange} />);
    const cb = screen.getByRole('checkbox');
    expect(cb).toBeDisabled();
    await user.click(cb);
    expect(onChange).not.toHaveBeenCalled();
    expect(cb).not.toBeChecked();
  });

  it('links the description (Figma "Checkbox with text")', () => {
    render(<Checkbox label="Newsletter" description="One email a week" />);
    expect(screen.getByRole('checkbox', { name: 'Newsletter' })).toHaveAccessibleDescription('One email a week');
  });

  it('forwards refs to the native input', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox ref={ref} label="Ref" />);
    expect(ref.current).toBe(screen.getByRole('checkbox'));
  });

  it('draws the check and minus glyphs to the Figma icon geometry', () => {
    const { container } = render(<Checkbox label="Glyphs" />);
    // Minus: Figma bar 8.26 × 1.2 at 3.87, 7.40 in the 16px icon box
    const bar = container.querySelector('.orbit-checkbox__dash rect')!;
    expect([bar.getAttribute('x'), bar.getAttribute('y'), bar.getAttribute('width'), bar.getAttribute('height')]).toEqual(['3.87', '7.4', '8.26', '1.2']);
    // Check: Figma bounds 9.31 × 7.89 at 3.26, 4.06 — path points inset by half the 1.6 stroke
    const check = container.querySelector('.orbit-checkbox__check path')!;
    const pts = check.getAttribute('d')!.replace('M', '').trim().split(/\s+/).map(Number);
    const xs = pts.filter((_, i) => i % 2 === 0), ys = pts.filter((_, i) => i % 2 === 1), half = Number(check.getAttribute('stroke-width')) / 2;
    expect(Math.min(...xs) - half).toBeCloseTo(3.26, 2);
    expect(Math.max(...xs) + half).toBeCloseTo(12.57, 2);
    expect(Math.min(...ys) - half).toBeCloseTo(4.06, 2);
    expect(Math.max(...ys) + half).toBeCloseTo(11.95, 2);
  });

  it('warns when there is no accessible name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Checkbox />);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'));
    warn.mockRestore();
  });

  it('has no serious accessibility violations', async () => {
    const { container } = render(
      <div>
        <Checkbox label="Default" />
        <Checkbox label="Checked" defaultChecked />
        <Checkbox label="Mixed" indeterminate />
        <Checkbox label="Error" hasError />
        <Checkbox label="Disabled" disabled />
        <Checkbox label="With text" description="Additional information" />
      </div>
    );
    expect(await seriousViolations(container)).toEqual([]);
  });

  it('styles only through Orbit tokens that exist in tokens.json', () => {
    const used = orbitVarsUsedIn('src/components/Checkbox/Checkbox.css');
    const defined = tokenCssVars();
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter(v => !defined.has(v))).toEqual([]);
  });
});
