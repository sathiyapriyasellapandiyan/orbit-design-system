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
  /** Accessible name of the Help bubble's close button (the Error bubble has none, as in Figma). Default: "Close message". */
  closeLabel?: string;
  /**
   * Where the label sits. "top" (default) = Figma InputField 311:260.
   * "inline" = Figma InputField Inline 311:353: label inside the field, before the value.
   */
  labelPosition?: InputLabelPosition;
  /**
   * Interactive control at the end of the field, after `suffix` (for example the password
   * show / hide button of InputPassword). Unlike `suffix`, it is not hidden from screen readers.
   */
  endAction?: ReactNode;
}

export type InputLabelPosition = 'top' | 'inline';

function present(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== '';
}

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref && typeof ref === 'object') (ref as { current: T | null }).current = value;
}

/*
 * DECISION: lookalike glyphs. Figma uses the Orbit icons "Information Circle", "Alert Circle" and
 * "Close"; their vector paths were not exported. The outer bounds match the Figma glyphs exactly:
 *  - Information / Alert Circle: 13.33 × 13.33 at 1.33, 1.33 in a 16px box (circle r 5.92 + 1.5 stroke).
 *  - Close: 9.87 × 9.87 at 5.07, 5.07 in a 20px box (round-capped lines inset by half the 1.6 stroke).
 */
const InfoIcon = () => (
  <svg viewBox="0 0 16 16" width="1em" height="1em" focusable="false" aria-hidden="true">
    <circle cx="8" cy="8" r="5.917" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 7.3v3.6M8 5.1v.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const AlertIcon = () => (
  <svg viewBox="0 0 16 16" width="1em" height="1em" focusable="false" aria-hidden="true">
    <circle cx="8" cy="8" r="5.917" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 4.9v3.8M8 10.8v.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 20 20" width="1em" height="1em" focusable="false" aria-hidden="true">
    <path d="M5.87 5.87l8.26 8.26M14.13 5.87l-8.26 8.26" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    help,
    error,
    prefix,
    suffix,
    id,
    className,
    disabled,
    closeLabel = 'Close message',
    labelPosition = 'top',
    endAction,
    'aria-describedby': describedBy,
    ...rest
  },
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
  const inline = labelPosition === 'inline';

  // Figma InputField Inline: the Prefix layer only exists in Type=Default; with Help / Error the
  // help / error icon takes its place, so a prefix is not shown then.
  const showPrefix = present(prefix) && !(inline && messageType !== 'default');
  devWarning(inline && present(prefix) && messageType !== 'default', 'Input labelPosition="inline" does not show `prefix` together with `help` / `error` (as in Figma).');

  const iconEl = icon && <span className="orbit-input__label-icon">{icon}</span>;
  const labelEl = present(label) && (
    <label className="orbit-input__label" htmlFor={inputId}>
      {label}
    </label>
  );
  const bubble = message && (
    <div
      id={messageId}
      className={cx('orbit-input__message', `orbit-input__message--${messageType}`)}
      data-dismissed={dismissed || undefined}
    >
      <div className="orbit-input__message-body">
        <span className="orbit-input__message-text">{message}</span>
        {/* Figma: only the Help bubble (311:296 / 311:383) has a Close icon; the Error bubble is text only. */}
        {messageType === 'help' && (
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
        )}
      </div>
      <span className="orbit-input__message-arrow" aria-hidden="true" />
    </div>
  );
  const prefixEl = showPrefix && <span className="orbit-input__affix" aria-hidden="true">{prefix}</span>;
  const control = (
    <input
      ref={mergedRef}
      id={inputId}
      className="orbit-input__control"
      disabled={disabled}
      aria-invalid={messageType === 'error' ? true : undefined}
      aria-describedby={describedByIds}
      {...rest}
    />
  );
  const fieldEnd = (
    <>
      {present(suffix) && <span className="orbit-input__affix" aria-hidden="true">{suffix}</span>}
      {present(endAction) && <span className="orbit-input__end-action">{endAction}</span>}
    </>
  );

  return (
    <div
      className={cx(
        'orbit-input',
        `orbit-input--${messageType}`,
        inline && 'orbit-input--inline',
        disabled && 'orbit-input--disabled',
        className
      )}
      data-type={messageType}
      data-label-position={labelPosition}
      onBlur={handleBlur}
      onKeyDown={e => {
        // DECISION: Escape hides the bubble for keyboard users (the close button is pointer-only).
        if (e.key === 'Escape' && message && !dismissed) setDismissed(true);
      }}
    >
      {inline ? (
        <>
          {/* Figma 311:383: the bubble sits over the top of the field, pointing at the inline label */}
          {bubble}
          <div className="orbit-input__field">
            {/* Figma "Wrapper": prefix, label and value share the inline label gap */}
            <div className="orbit-input__inline-wrapper">
              {prefixEl}
              {(iconEl || labelEl) && (
                <span className="orbit-input__inline-label">
                  {iconEl}
                  {labelEl}
                </span>
              )}
              {control}
            </div>
            {fieldEnd}
          </div>
        </>
      ) : (
        <>
          {(present(label) || message) && (
            <div className={cx('orbit-input__header', icon && 'orbit-input__header--with-icon')}>
              {iconEl}
              {labelEl}
              {bubble}
            </div>
          )}
          <div className="orbit-input__field">
            {prefixEl}
            {control}
            {fieldEnd}
          </div>
        </>
      )}
    </div>
  );
});
