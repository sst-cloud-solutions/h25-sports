import React from 'react';

const Badge = ({ children, variant = 'pill', className = '', icon }) => {
  const variants = {
    pill: `
      bg-[var(--color-pill-bg)]
      text-[var(--color-text-secondary)]
    `,
    brand: `
      bg-[var(--color-badge-bg)]
      text-[var(--color-brand-primary)]
    `,
    success: `
      bg-[rgba(31,210,134,0.16)]
      text-[var(--color-status-success)]
    `,
    warning: `
      bg-[rgba(255,200,87,0.16)]
      text-[var(--color-status-warning)]
    `,
    danger: `
      bg-[rgba(255,75,92,0.16)]
      text-[var(--color-status-danger)]
    `,
    info: `
      bg-[rgba(56,182,255,0.16)]
      text-[var(--color-status-info)]
    `,
  };

  const baseClasses = `
    inline-flex items-center gap-1.5
    rounded-[var(--radius-pill)]
    px-3 py-1
    text-xs font-medium uppercase tracking-wide
  `;

  const variantClasses = variants[variant] || variants.pill;

  return (
    <span className={`${baseClasses} ${variantClasses} ${className}`}>
      {icon && <span className="inline-flex">{icon}</span>}
      {children}
    </span>
  );
};

export default Badge;
