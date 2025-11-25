import React from 'react';

const Button = ({
  children,
  variant = 'primary',
  size = 'default',
  onClick,
  disabled = false,
  className = '',
  icon,
  type = 'button'
}) => {
  const variants = {
    primary: `
      bg-[var(--color-brand-primary)]
      hover:bg-[var(--color-brand-primary-strong)]
      text-[var(--color-text-inverse)]
      active:scale-95
    `,
    primaryGhost: `
      bg-[var(--color-badge-bg)]
      hover:bg-[var(--color-brand-primary-soft-hover)]
      text-[var(--color-brand-primary)]
      active:scale-95
    `,
    secondary: `
      bg-[var(--color-bg-surface-alt)]
      hover:bg-[var(--color-bg-surface-elevated)]
      text-[var(--color-text-primary)]
      border border-[var(--color-border-subtle)]
      active:scale-95
    `,
    icon: `
      bg-[var(--color-bg-surface-alt)]
      hover:bg-[var(--color-brand-primary-soft)]
      text-[var(--color-text-secondary)]
      w-10 h-10 p-0 flex items-center justify-center
      active:scale-95
    `,
  };

  const sizes = {
    small: 'h-9 px-3 py-1 text-xs',
    default: 'h-11 px-4 py-2 text-sm',
    large: 'h-12 px-6 py-3 text-base',
  };

  const disabledClasses = disabled
    ? 'opacity-50 cursor-not-allowed hover:bg-opacity-100'
    : '';

  const baseClasses = `
    rounded-[var(--radius-pill)]
    font-semibold
    shadow-[var(--shadow-soft)]
    transition-all duration-200
    inline-flex items-center justify-center gap-2
  `;

  const variantClasses = variants[variant] || variants.primary;
  const sizeClasses = sizes[size] || sizes.default;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses} ${sizeClasses} ${disabledClasses} ${className}`}
    >
      {icon && <span className="inline-flex">{icon}</span>}
      {children}
    </button>
  );
};

export default Button;
