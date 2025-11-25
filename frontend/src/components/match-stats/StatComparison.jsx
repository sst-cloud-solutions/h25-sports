import React from 'react';

const StatComparison = ({ label, homeValue, awayValue, isPercentage = false }) => {
  const total = homeValue + awayValue;
  const homePercentage = total > 0 ? (homeValue / total) * 100 : 0;
  const awayPercentage = total > 0 ? (awayValue / total) * 100 : 0;

  return (
    <div className="mb-6 last:mb-0">
      {/* Label and Values */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          {homeValue}{isPercentage ? '%' : ''}
        </span>
        <span className="text-xs uppercase tracking-wide text-[var(--color-text-muted)] font-medium">
          {label}
        </span>
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          {awayValue}{isPercentage ? '%' : ''}
        </span>
      </div>

      {/* Bar Chart */}
      <div className="flex items-center gap-1 h-2 rounded-full overflow-hidden bg-[var(--color-bg-surface-elevated)]">
        {/* Home Team Bar */}
        <div
          className="h-full bg-[var(--color-chart-bar-home)] transition-all duration-500 rounded-l-full"
          style={{ width: `${homePercentage}%` }}
        />
        {/* Away Team Bar */}
        <div
          className="h-full bg-[var(--color-chart-bar-away)] transition-all duration-500 rounded-r-full"
          style={{ width: `${awayPercentage}%` }}
        />
      </div>
    </div>
  );
};

export default StatComparison;
