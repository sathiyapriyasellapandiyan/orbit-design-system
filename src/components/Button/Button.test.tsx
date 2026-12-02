import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Button, BUTTON_SIZES, BUTTON_VARIANTS } from './Button';
import { seriousViolations } from '../../../tests/axe';
import { orbitVarsUsedIn, tokenCssVars } from '../../../tests/cssTokens';

const Icon = () => <svg data-testid="icon" viewBox="0 0 16 16" />;

describe('Button', () => {
  it('renders a native button with its label and safe defaults', () => {
    render(<Button>Book flight</Button>);
    const btn = screen.getByRole('button', { name: 'Book flight' });
    expect(btn.tagName).toBe('BUTTON');
    expect(btn).toHaveAttribute('type', 'button');
    expect(btn).toHaveClass('orbit-button', 'orbit-button--primary', 'orbit-button--normal');
  });

  it('exposes exactly the Figma Type and Size options', () => {
    expect(BUTTON_VARIANTS).toEqual(['primary', 'primarySubtle', 'secondary', 'critical', 'criticalSubtle', 'white']);
    expect(BUTTON_SIZES).toEqual(['small', 'normal', 'large']);
  });

  it.each([
    ['primary', 'orbit-button--primary'],
    ['primarySubtle', 'orbit-button--primary-subtle'],
    ['secondary', 'orbit-button--secondary'],
    ['critical', 'orbit-button--critical'],
    ['criticalSubtle', 'orbit-button--critical-subtle'],
    ['white', 'orbit-button--white']
  ] as const)('applies variant %s', (variant, cls) => {
    render(<Button variant={variant}>Go</Button>);
    expect(screen.getByRole('button')).toHaveClass(cls);
  });

  it.each(BUTTON_SIZES)('applies size %s', size => {
    render(<Button size={size}>Go</Button>);
    expect(screen.getByRole('button')).toHaveClass(`orbit-button--${size}`);
  });

  it('renders left and right icons as decorative', () => {
    render(<Button iconLeft={<Icon />} iconRight={<Icon />}>Next</Button>);
    const icons = screen.getAllByTestId('icon');
    expect(icons).toHaveLength(2);
    icons.forEach(i => expect(i.parentElement).toHaveAttribute('aria-hidden', 'true'));
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
  });

  it('renders an icon-only button named by aria-label', () => {
    render(<Button icon={<Icon />} aria-label="Search" />);
    const btn = screen.getByRole('button', { name: 'Search' });
    expect(btn).toHaveClass('orbit-button--icon-only');
  });

  it('warns when an icon-only button has no accessible name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<Button icon={<Icon />} />);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'));
    warn.mockRestore();
  });

  it('calls onClick on mouse and keyboard activation', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Pay</Button>);
    await user.click(screen.getByRole('button'));
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('does not fire onClick when disabled and leaves the tab order', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <Button disabled onClick={onClick}>Pay</Button>
        <Button>Other</Button>
      </>
    );
    await user.click(screen.getByRole('button', { name: 'Pay' }));
    expect(onClick).not.toHaveBeenCalled();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Other' })).toHaveFocus();
  });

  it('forwards refs and passes through native attributes', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref} type="submit" data-testid="b" className="extra">Send</Button>);
    expect(ref.current).toBe(screen.getByTestId('b'));
    expect(ref.current).toHaveAttribute('type', 'submit');
    expect(ref.current).toHaveClass('extra');
  });

  it('has no serious accessibility violations', async () => {
    const { container } = render(
      <div>
        <Button>Label</Button>
        <Button icon={<Icon />} aria-label="Close" />
      </div>
    );
    expect(await seriousViolations(container)).toEqual([]);
  });

  it('styles only through Orbit tokens that exist in tokens.json', () => {
    const used = orbitVarsUsedIn('src/components/Button/Button.css');
    const defined = tokenCssVars();
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter(v => !defined.has(v))).toEqual([]);
    for (const t of ['primary', 'primary-subtle', 'secondary', 'critical', 'critical-subtle', 'white']) {
      for (const p of ['background', 'foreground']) {
        for (const s of ['', '-hover', '-active']) expect(used).toContain(`--orbit-button-${t}-${p}${s}`);
      }
    }
    for (const size of ['small', 'normal', 'large']) {
      for (const p of ['height', 'padding', 'label-spacer', 'radius', 'font-size', 'line-height', 'font-weight', 'icon-size', 'icon-only-width']) {
        expect(used).toContain(`--orbit-button-${size}-${p}`);
      }
    }
  });

  it('adds the Figma icon-wrapper spacing on the label side of each icon', () => {
    render(<Button iconLeft={<Icon />} iconRight={<Icon />}>Next</Button>);
    const [left, right] = screen.getAllByTestId('icon').map(i => i.parentElement!);
    expect(left).toHaveClass('orbit-button__icon--start');
    expect(right).toHaveClass('orbit-button__icon--end');
    const css = readFileSync(resolve(__dirname, 'Button.css'), 'utf8');
    expect(css).toMatch(/\.orbit-button__icon--start\s*\{\s*padding-inline-end: var\(--_btn-icon-spacing\)/);
    expect(css).toMatch(/\.orbit-button__icon--end\s*\{\s*padding-inline-start: var\(--_btn-icon-spacing\)/);
    expect(orbitVarsUsedIn('src/components/Button/Button.css')).toEqual(
      expect.arrayContaining(['--orbit-button-small-icon-spacing', '--orbit-button-normal-icon-spacing'])
    );
  });

  it('draws no border (Figma Button variants have no stroke)', () => {
    const css = readFileSync(resolve(__dirname, 'Button.css'), 'utf8');
    expect(css).not.toMatch(/border-color|border-width/);
  });
});
