import { forwardRef, useCallback, useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { cx } from '../../utils/cx';
import { devWarning } from '../../utils/devWarning';
import './Checkbox.css';

/**
 * Figma: Checkbox (component set 9:3221) and "Checkbox with text" (component 1:2969).
 *   Selected = No | Yes | Indeterminate  -> checked / indeterminate
 *   State    = Default | Focus | Error | Disabled -> (real focus) / hasError / disabled
 *   Label, Description, Show description -> label, description
 */
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Figma "Label" (Checkbox with text). Omit for a bare box (then pass aria-label). */
  label?: ReactNode;
  /** Figma "Description" + "Show description". */
  description?: ReactNode;
  /** Figma Selected=Indeterminate. Visual and accessible "mixed" state. */
  indeterminate?: boolean;
  /** Figma State=Error. Marks the checkbox invalid (aria-invalid). */
  hasError?: boolean;
}

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref && typeof ref === 'object') (ref as { current: T | null }).current = value;
}

function present(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== '';
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, indeterminate = false, hasError = false, disabled, id, className, 'aria-describedby': describedBy, ...rest },
  forwardedRef
) {
  const autoId = useId();
  const inputId = id ?? `orbit-checkbox-${autoId}`;
  const descriptionId = `${inputId}-description`;
  const labelId = `${inputId}-label`;
  const innerRef = useRef<HTMLInputElement | null>(null);

  const mergedRef = useCallback(
    (node: HTMLInputElement | null) => {
      innerRef.current = node;
      setRef(forwardedRef, node);
    },
    [forwardedRef]
  );

  // `indeterminate` is a DOM property only (no HTML attribute), so it is set imperatively.
  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  devWarning(
    !present(label) && !rest['aria-label'] && !rest['aria-labelledby'],
    'Checkbox without a visible label needs an aria-label or aria-labelledby.'
  );

  const hasDescription = present(description);
  const hasLabel = present(label);
  // The wrapping <label> makes the whole row clickable, but its text would also include the
  // description. Name the input from the label text only; the description becomes its description.
  const labelledBy = rest['aria-labelledby'] ?? (hasLabel && !rest['aria-label'] ? labelId : undefined);
  const describedByIds = [describedBy, hasDescription ? descriptionId : undefined].filter(Boolean).join(' ') || undefined;

  return (
    <label
      className={cx('orbit-checkbox', hasError && 'orbit-checkbox--error', disabled && 'orbit-checkbox--disabled', className)}
      htmlFor={inputId}
    >
      <span className="orbit-checkbox__control">
        <input
          ref={mergedRef}
          id={inputId}
          type="checkbox"
          className="orbit-checkbox__input"
          disabled={disabled}
          aria-invalid={hasError ? true : undefined}
          aria-describedby={describedByIds}
          {...rest}
          aria-labelledby={labelledBy}
        />
        <span className="orbit-checkbox__box" aria-hidden="true">
          {/*
            Glyphs in Figma's 16px icon box (placed at 4,4 in the 24px control):
            - "Check": bounds 9.31 × 7.89 at 3.26, 4.06. The vector path was not exported, so this is a
              lookalike: a round-capped 1.6 stroke whose outer edge fills exactly those bounds (DECISION).
            - "Minus": a 8.26 × 1.2 bar at 3.87, 7.40, reproduced exactly.
          */}
          <svg className="orbit-checkbox__check" viewBox="0 0 16 16" width="1em" height="1em" focusable="false">
            <path d="M4.06 8.3 6.8 11.15 11.77 4.86" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg className="orbit-checkbox__dash" viewBox="0 0 16 16" width="1em" height="1em" focusable="false">
            <rect x="3.87" y="7.4" width="8.26" height="1.2" rx="0.6" fill="currentColor" />
          </svg>
        </span>
      </span>
      {(hasLabel || hasDescription) && (
        <span className="orbit-checkbox__text">
          {hasLabel && (
            <span id={labelId} className="orbit-checkbox__label">
              {label}
            </span>
          )}
          {hasDescription && (
            <span id={descriptionId} className="orbit-checkbox__description">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
});
