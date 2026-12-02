import { forwardRef, useCallback, useId, useRef, useState, type FocusEvent, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '../../utils/cx';
import { devWarning } from '../../utils/devWarning';
import './Input.css';

/**
 * Figma: InputField (component set 311:260).
 * Figma "Type" (Default | Help | Error) is derived from the message props:
 *   error set -> Error, help set -> Help, neither -> Default.
 * Figma shows Help / Error as an icon before the label, and the message itself as a bubble
 * above the field ONLY while the field is focused (Focus=True variants 311:296 / 311:312).
 * The message is always linked with aria-describedby, so screen readers get it even when the
 * bubble is hidden.
 */
export type InputMessageType = 'default' | 'help' | 'error';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  /** Figma "Label" (BOOLEAN) + "↳ Text". Omit for no visible label (then pass aria-label). */
  label?: ReactNode;
  /** Figma "Help message" (Type=Help). */
  help?: ReactNode;
  /** Figma "Error message" (Type=Error). Takes priority over `help`. */
  error?: ReactNode;
  /** Figma "Prefix" (BOOLEAN) + "↳ Prefix instance". Decorative content before the value. */
  prefix?: ReactNode;
  /** Figma "Suffix" (BOOLEAN) + "↳ Suffix instance". Decorative content after the value. */
  suffix?: ReactNode;
  /** Accessible name of the bubble's close button. Default: "Close message". */
  closeLabel?: string;
}

function present(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== '';
}

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref && typeof ref === 'object') (ref as { current: T | null }).current = value;
}

/* DECISION: placeholder glyphs. Figma uses Orbit icons "Information Circle" and "Alert Circle". */
const InfoIcon = () => (
  <svg viewBox="0 0 16 16" width="1em" height="1em" focusable="false" aria-hidden="true">
    <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 7.2v4M8 4.8v.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const AlertIcon = () => (
  <svg viewBox="0 0 16 16" width="1em" height="1em" focusable="false" aria-hidden="true">
    <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 4.6v4.2M8 11v.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 20 20" width="1em" height="1em" focusable="false" aria-hidden="true">
    <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, help, error, prefix, suffix, id, className, disabled, closeLabel = 'Close message', 'aria-describedby': describedBy, ...rest },
  forwardedRef
) {
  const autoId = useId();
  const inputId = id ?? `orbit-input-${autoId}`;
  const messageId = `${inputId}-message`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const mergedRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      setRef(forwardedRef, node);
    },
    [forwardedRef]
  );

  const messageType: InputMessageType = present(error) ? 'error' : present(help) ? 'help' : 'default';
  const message = messageType === 'error' ? error : messageType === 'help' ? help : null;

  devWarning(
    !present(label) && !rest['aria-label'] && !rest['aria-labelledby'],
    'Input without a visible label needs an aria-label or aria-labelledby.'
  );

  const describedByIds = [describedBy, message ? messageId : undefined].filter(Boolean).join(' ') || undefined;

  // The bubble comes back the next time focus enters the component after it has left.
  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDismissed(false);
  };

  const icon = messageType === 'help' ? <InfoIcon /> : messageType === 'error' ? <AlertIcon /> : null;

  return (
    <div
      className={cx('orbit-input', `orbit-input--${messageType}`, disabled && 'orbit-input--disabled', className)}
      data-type={messageType}
      onBlur={handleBlur}
      onKeyDown={e => {
        // DECISION: Escape hides the bubble for keyboard users (the close button is pointer-only).
        if (e.key === 'Escape' && message && !dismissed) setDismissed(true);
      }}
    >
      {(present(label) || message) && (
        <div className={cx('orbit-input__header', icon && 'orbit-input__header--with-icon')}>
          {icon && <span className="orbit-input__label-icon">{icon}</span>}
          {present(label) && (
            <label className="orbit-input__label" htmlFor={inputId}>
              {label}
            </label>
          )}
          {message && (
            <div
              id={messageId}
              className={cx('orbit-input__message', `orbit-input__message--${messageType}`)}
              data-dismissed={dismissed || undefined}
            >
              <div className="orbit-input__message-body">
                <span className="orbit-input__message-text">{message}</span>
                <button
                  type="button"
                  className="orbit-input__message-close"
                  aria-label={closeLabel}
                  tabIndex={-1}
                  onMouseDown={e => e.preventDefault() /* keep focus in the field */}
                  onClick={() => {
                    setDismissed(true);
                    inputRef.current?.focus();
                  }}
                >
                  <CloseIcon />
                </button>
              </div>
              <span className="orbit-input__message-arrow" aria-hidden="true" />
            </div>
          )}
        </div>
      )}
      <div className="orbit-input__field">
        {present(prefix) && <span className="orbit-input__affix" aria-hidden="true">{prefix}</span>}
        <input
          ref={mergedRef}
          id={inputId}
          className="orbit-input__control"
          disabled={disabled}
          aria-invalid={messageType === 'error' ? true : undefined}
          aria-describedby={describedByIds}
          {...rest}
        />
        {present(suffix) && <span className="orbit-input__affix" aria-hidden="true">{suffix}</span>}
      </div>
    </div>
  );
});
