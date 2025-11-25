import React from 'react';
import Badge from '../common/Badge';

const PlayerStatsRow = ({ player }) => {
  const teamBadgeVariant = player.team === 'MUN' ? 'danger' : 'info';

  return (
    <tr className="h-14 hover:bg-[var(--color-bg-surface-alt)] transition-colors border-b border-[var(--color-border-subtle)] last:border-0">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[var(--color-bg-surface-alt)] text-[var(--color-text-primary)] font-semibold text-sm">
            {player.number}
          </div>
          <div>
            <div className="font-semibold text-[var(--color-text-primary)]">
              {player.name}
            </div>
            <div className="text-xs text-[var(--color-text-muted)]">
              {player.position}
            </div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        <Badge variant={teamBadgeVariant} className="text-xs">
          {player.team}
        </Badge>
      </td>
      <td className="px-4 py-3 text-center">
        <div className="text-[var(--color-text-primary)] font-medium">
          {player.passes.completed}/{player.passes.attempted}
        </div>
        <div className="text-xs text-[var(--color-text-muted)]">
          {player.passes.accuracy.toFixed(1)}%
        </div>
      </td>
      <td className="px-4 py-3 text-center">
        <div className="text-[var(--color-text-primary)] font-medium">
          {player.shots.total}
        </div>
        <div className="text-xs text-[var(--color-text-muted)]">
          {player.shots.onTarget} on target
        </div>
      </td>
      <td className="px-4 py-3 text-center text-[var(--color-text-primary)] font-medium">
        {player.tackles}
      </td>
      <td className="px-4 py-3 text-center text-[var(--color-text-primary)] font-medium">
        {player.interceptions}
      </td>
      <td className="px-4 py-3 text-center text-[var(--color-text-primary)] font-medium">
        {player.distanceRun.toFixed(1)} km
      </td>
      <td className="px-4 py-3 text-center">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[var(--color-brand-primary)] bg-opacity-20 text-[var(--color-brand-primary)] font-bold">
          {player.rating.toFixed(1)}
        </div>
      </td>
    </tr>
  );
};

export default PlayerStatsRow;
