import React from 'react';
import Card from '../common/Card';
import Badge from '../common/Badge';

const ScoreCard = ({ matchInfo }) => {
  const { homeTeam, awayTeam, status, minute, venue, competition } = matchInfo;

  return (
    <Card className="relative overflow-hidden">
      {/* Live Indicator */}
      {status === 'live' && (
        <div className="absolute top-4 right-4">
          <Badge variant="danger" icon={<span className="w-2 h-2 bg-[var(--color-status-danger)] rounded-full animate-pulse"></span>}>
            LIVE
          </Badge>
        </div>
      )}

      {/* Match Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Badge variant="brand">{competition}</Badge>
          <span className="text-[var(--color-text-muted)] text-sm">{venue}</span>
        </div>
      </div>

      {/* Score Display */}
      <div className="flex items-center justify-between gap-8">
        {/* Home Team */}
        <div className="flex-1 text-center">
          <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-2">
            {homeTeam.name}
          </h2>
          <p className="text-[var(--color-text-muted)] text-sm uppercase tracking-wide">
            {homeTeam.shortName}
          </p>
        </div>

        {/* Score */}
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-5xl font-bold text-[var(--color-text-primary)]">
              {homeTeam.score}
            </div>
          </div>
          <div className="text-3xl font-bold text-[var(--color-text-muted)]">
            -
          </div>
          <div className="text-center">
            <div className="text-5xl font-bold text-[var(--color-text-primary)]">
              {awayTeam.score}
            </div>
          </div>
        </div>

        {/* Away Team */}
        <div className="flex-1 text-center">
          <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-2">
            {awayTeam.name}
          </h2>
          <p className="text-[var(--color-text-muted)] text-sm uppercase tracking-wide">
            {awayTeam.shortName}
          </p>
        </div>
      </div>

      {/* Match Time */}
      {status === 'live' && (
        <div className="mt-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-bg-surface-alt)]">
            <span className="text-lg font-semibold text-[var(--color-status-danger)]">
              {minute}'
            </span>
            <span className="text-[var(--color-text-muted)] text-sm">
              Match in progress
            </span>
          </div>
        </div>
      )}
    </Card>
  );
};

export default ScoreCard;
