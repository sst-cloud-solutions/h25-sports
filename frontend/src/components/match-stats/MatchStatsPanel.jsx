import React from 'react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import StatComparison from './StatComparison';

const MatchStatsPanel = ({ matchStats, homeTeam, awayTeam }) => {
  const stats = [
    {
      label: 'Possession',
      homeValue: matchStats.possession.home,
      awayValue: matchStats.possession.away,
      isPercentage: true,
    },
    {
      label: 'Shots',
      homeValue: matchStats.shots.home,
      awayValue: matchStats.shots.away,
    },
    {
      label: 'Shots on Target',
      homeValue: matchStats.shotsOnTarget.home,
      awayValue: matchStats.shotsOnTarget.away,
    },
    {
      label: 'Corners',
      homeValue: matchStats.corners.home,
      awayValue: matchStats.corners.away,
    },
    {
      label: 'Fouls',
      homeValue: matchStats.fouls.home,
      awayValue: matchStats.fouls.away,
    },
    {
      label: 'Yellow Cards',
      homeValue: matchStats.yellowCards.home,
      awayValue: matchStats.yellowCards.away,
    },
    {
      label: 'Red Cards',
      homeValue: matchStats.redCards.home,
      awayValue: matchStats.redCards.away,
    },
    {
      label: 'Offsides',
      homeValue: matchStats.offsides.home,
      awayValue: matchStats.offsides.away,
    },
  ];

  return (
    <Card>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Match Statistics
        </h2>
      </div>

      {/* Team Names */}
      <div className="flex items-center justify-between mb-6">
        <Badge variant="danger" className="text-sm">
          {homeTeam}
        </Badge>
        <Badge variant="info" className="text-sm">
          {awayTeam}
        </Badge>
      </div>

      {/* Stats Comparisons */}
      <div>
        {stats.map((stat, index) => (
          <StatComparison
            key={index}
            label={stat.label}
            homeValue={stat.homeValue}
            awayValue={stat.awayValue}
            isPercentage={stat.isPercentage}
          />
        ))}
      </div>
    </Card>
  );
};

export default MatchStatsPanel;
