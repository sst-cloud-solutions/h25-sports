import React from 'react';
import Card from '../common/Card';

const QuickStatsBar = ({ matchInfo }) => {
  const { attendance, date } = matchInfo;

  const stats = [
    { label: 'Attendance', value: attendance.toLocaleString() },
    { label: 'Date', value: new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })},
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {stats.map((stat, index) => (
        <Card key={index} variant="stat">
          <div className="flex flex-col">
            <span className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)] mb-1">
              {stat.label}
            </span>
            <span className="text-2xl font-bold text-[var(--color-text-primary)]">
              {stat.value}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default QuickStatsBar;
