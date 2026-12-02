import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { devWarning } from '../../utils/devWarning';
import './Button.css';

/**
 * Figma: Button (component set 92:1340), property "Type".
 * Figma option -> prop value:
 *   Primary -> primary, Primary Subtle -> primarySubtle, Secondary -> secondary,
 *   Critical -> critical, Critical Subtle -> criticalSubtle, White -> white
 */
export const BUTTON_VARIANTS = ['primary', 'primarySubtle', 'secondary', 'critical', 'criticalSubtle', 'white'] as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

/** Figma: property "Size" — Small | Normal | Large (default Normal). */
export const BUTTON_SIZES = ['small', 'normal', 'large'] as const;
export type ButtonSize = (typeof BUTTON_SIZES)[number];

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Figma "Type". Named `variant` because `type` is the native HTML button attribute. Default: "primary". */
  variant?: ButtonVariant;
  /** Figma "Size". Default: "normal". */
  size?: ButtonSize;
  /** Figma "Label" (TEXT property). Leave empty and pass `icon` for an icon-only button. */
  children?: ReactNode;
  /** Figma "IconLeft" (BOOLEAN) + "↳ IconLeft instance" (INSTANCE_SWAP). */
  iconLeft?: ReactNode;
  /** Figma "IconRight" (BOOLEAN) + "↳ IconRight instance" (INSTANCE_SWAP). */
  iconRight?: ReactNode;
  /** Figma "IconOnly=True" + "↳ Icon instance". Requires `aria-label` when there is no visible label. */
  icon?: ReactNode;
}

const variantClass: Record<ButtonVariant, string> = {
  primary: 'primary',
  primarySubtle: 'primary-subtle',
  secondary: 'secondary',
  critical: 'critical',
  criticalSubtle: 'critical-subtle',
  white: 'white'
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'normal', children, iconLeft, iconRight, icon, className, type = 'button', ...rest },
  ref
) {
  const hasLabel = children !== undefined && children !== null && children !== false && children !== '';
  const iconOnly = !hasLabel && icon !== undefined && icon !== null;

  devWarning(
    iconOnly && !rest['aria-label'] && !rest['aria-labelledby'],
    'Icon-only Button needs an aria-label or aria-labelledby so screen readers can name it.'
  );

  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        'orbit-button',
        `orbit-button--${variantClass[variant]}`,
        `orbit-button--${size}`,
        iconOnly && 'orbit-button--icon-only',
        className
      )}
      data-variant={variant}
      data-size={size}
      {...rest}
    >
      {iconOnly ? (
        <span className="orbit-button__icon" aria-hidden="true">{icon}</span>
      ) : (
        <>
          {iconLeft && <span className="orbit-button__icon orbit-button__icon--start" aria-hidden="true">{iconLeft}</span>}
          {hasLabel && <span className="orbit-button__label">{children}</span>}
          {iconRight && <span className="orbit-button__icon orbit-button__icon--end" aria-hidden="true">{iconRight}</span>}
        </>
      )}
    </button>
  );
});
