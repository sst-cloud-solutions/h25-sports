import React from 'react';

const Card = ({ children, className = '', variant = 'primary', onClick }) => {
  const variants = {
    primary: 'bg-[var(--color-bg-surface)]',
    elevated: 'bg-[var(--color-bg-surface-alt)] shadow-[var(--shadow-strong)]',
    stat: 'bg-[var(--color-bg-surface-alt)] p-4',
  };

  const baseClasses = 'rounded-[var(--radius-xl)] p-6 shadow-[var(--shadow-soft)] border border-[var(--color-border-subtle)]';
  const variantClasses = variants[variant] || variants.primary;
  const cursorClass = onClick ? 'cursor-pointer hover:border-[var(--color-border-strong)] transition-all' : '';

  return (
    <div
      className={`${baseClasses} ${variantClasses} ${cursorClass} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
};

export default Card;
