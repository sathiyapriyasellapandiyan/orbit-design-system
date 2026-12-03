import { forwardRef, useId, useState, type ReactNode } from 'react';
import { Input, type InputProps } from '../Input';
import { cx } from '../../utils/cx';
import './InputPassword.css';

/**
 * Figma: InputField Password (component set 311:434) + _Validation strength meter (313:191).
 * Built on Input: same label, field, help / error bubble and accessibility. Adds:
 *  - a show / hide button at the end of the field (Figma Suffix "Visibility"), and
 *  - an optional strength meter below the field (Figma _Validation, Level = Weak | Medium | Strong).
 */
export const PASSWORD_STRENGTHS = ['weak', 'medium', 'strong'] as const;
export type PasswordStrength = (typeof PASSWORD_STRENGTHS)[number];

export interface InputPasswordProps extends Omit<InputProps, 'type' | 'suffix' | 'endAction' | 'labelPosition'> {
  /**
   * Strength level to show below the field (Figma _Validation). Omit to hide the meter.
   * DECISION: the app decides the level; this component does not judge passwords.
   */
  strength?: PasswordStrength;
  /** Text shown for each level. Default: "Weak", "Medium", "Strong" (as in Figma). */
  strengthLabels?: Partial<Record<PasswordStrength, ReactNode>>;
  /** Accessible name of the button while the password is hidden. Default: "Show password". */
  showPasswordLabel?: string;
  /** Accessible name of the button while the password is visible. Default: "Hide password". */
  hidePasswordLabel?: string;
  /** Start with the password visible. Default: false. */
  defaultVisible?: boolean;
}

const DEFAULT_STRENGTH_LABELS: Record<PasswordStrength, string> = { weak: 'Weak', medium: 'Medium', strong: 'Strong' };

/*
 * DECISION: lookalike of the Orbit "Visibility" icon (vector not exported), drawn to Figma's glyph
 * bounds: 16.67 × 11.11, centred in the 20px icon box (outline inset by half its 1.5 stroke).
 * Figma has no "visibility off" icon, so the same eye is used in both states; screen readers hear
 * "Show password" / "Hide password".
 */
const VisibilityIcon = () => (
  <svg viewBox="0 0 20 20" width="1em" height="1em" focusable="false" aria-hidden="true">
    <path
      d="M2.42 10C4.2 6.9 6.9 5.19 10 5.19S15.8 6.9 17.58 10C15.8 13.1 13.1 14.81 10 14.81S4.2 13.1 2.42 10Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <circle cx="10" cy="10" r="2.4" fill="currentColor" />
  </svg>
);

export const InputPassword = forwardRef<HTMLInputElement, InputPasswordProps>(function InputPassword(
  {
    strength,
    strengthLabels,
    showPasswordLabel = 'Show password',
    hidePasswordLabel = 'Hide password',
    defaultVisible = false,
    className,
    id,
    disabled,
    'aria-describedby': describedBy,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const inputId = id ?? `orbit-input-password-${autoId}`;
  const meterId = `${inputId}-strength`;
  const [visible, setVisible] = useState(defaultVisible);
  const labels = { ...DEFAULT_STRENGTH_LABELS, ...strengthLabels };

  const toggle = (
    <button
      type="button"
      className="orbit-input-password__toggle"
      aria-label={visible ? hidePasswordLabel : showPasswordLabel}
      aria-controls={inputId}
      disabled={disabled}
      onMouseDown={e => e.preventDefault() /* keep focus (and the help bubble) in the field */}
      onClick={() => setVisible(v => !v)}
    >
      <VisibilityIcon />
    </button>
  );

  return (
    <div className={cx('orbit-input-password', className)} data-visible={visible}>
      <Input
        ref={ref}
        {...rest}
        id={inputId}
        disabled={disabled}
        type={visible ? 'text' : 'password'}
        endAction={toggle}
        aria-describedby={[describedBy, strength ? meterId : undefined].filter(Boolean).join(' ') || undefined}
      />
      {strength && (
        <div id={meterId} className={cx('orbit-password-strength', `orbit-password-strength--${strength}`)} data-strength={strength}>
          <span className="orbit-password-strength__track" aria-hidden="true">
            <span className="orbit-password-strength__fill" />
          </span>
          {/* The level is text, so it is read out; aria-live announces changes while typing. */}
          <span className="orbit-password-strength__label" aria-live="polite">
            {labels[strength]}
          </span>
        </div>
      )}
    </div>
  );
});
