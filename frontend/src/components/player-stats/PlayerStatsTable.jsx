import React, { useState, useMemo } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import PlayerStatsRow from './PlayerStatsRow';

const PlayerStatsTable = ({ players }) => {
  const [sortConfig, setSortConfig] = useState({ key: 'rating', direction: 'desc' });
  const [teamFilter, setTeamFilter] = useState('all');

  // Sort and filter logic
  const sortedAndFilteredPlayers = useMemo(() => {
    let filtered = [...players];

    // Apply team filter
    if (teamFilter !== 'all') {
      filtered = filtered.filter(player => player.team === teamFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue, bValue;

      switch (sortConfig.key) {
        case 'name':
          aValue = a.name;
          bValue = b.name;
          break;
        case 'passes':
          aValue = a.passes.accuracy;
          bValue = b.passes.accuracy;
          break;
        case 'shots':
          aValue = a.shots.total;
          bValue = b.shots.total;
          break;
        case 'tackles':
          aValue = a.tackles;
          bValue = b.tackles;
          break;
        case 'interceptions':
          aValue = a.interceptions;
          bValue = b.interceptions;
          break;
        case 'distance':
          aValue = a.distanceRun;
          bValue = b.distanceRun;
          break;
        case 'rating':
          aValue = a.rating;
          bValue = b.rating;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return filtered;
  }, [players, sortConfig, teamFilter]);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return (
        <svg className="w-4 h-4 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    return sortConfig.direction === 'asc' ? (
      <svg className="w-4 h-4 text-[var(--color-brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
      </svg>
    ) : (
      <svg className="w-4 h-4 text-[var(--color-brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    );
  };

  return (
    <Card>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Player Statistics
        </h2>

        {/* Team Filter */}
        <div className="flex gap-2">
          <Button
            variant={teamFilter === 'all' ? 'primary' : 'secondary'}
            size="small"
            onClick={() => setTeamFilter('all')}
          >
            All
          </Button>
          <Button
            variant={teamFilter === 'MUN' ? 'primary' : 'secondary'}
            size="small"
            onClick={() => setTeamFilter('MUN')}
          >
            MUN
          </Button>
          <Button
            variant={teamFilter === 'EVE' ? 'primary' : 'secondary'}
            size="small"
            onClick={() => setTeamFilter('EVE')}
          >
            EVE
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--color-border-strong)]">
              <th
                className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)] cursor-pointer hover:text-[var(--color-text-primary)] transition-colors"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center gap-2">
                  Player
                  {getSortIcon('name')}
                </div>
              </th>
              <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
                Team
              </th>
              <th
                className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)] cursor-pointer hover:text-[var(--color-text-primary)] transition-colors"
                onClick={() => handleSort('passes')}
              >
                <div className="flex items-center justify-center gap-2">
                  Passes
                  {getSortIcon('passes')}
                </div>
              </th>
              <th
                className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)] cursor-pointer hover:text-[var(--color-text-primary)] transition-colors"
                onClick={() => handleSort('shots')}
              >
                <div className="flex items-center justify-center gap-2">
                  Shots
                  {getSortIcon('shots')}
                </div>
              </th>
              <th
                className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)] cursor-pointer hover:text-[var(--color-text-primary)] transition-colors"
                onClick={() => handleSort('tackles')}
              >
                <div className="flex items-center justify-center gap-2">
                  Tackles
                  {getSortIcon('tackles')}
                </div>
              </th>
              <th
                className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)] cursor-pointer hover:text-[var(--color-text-primary)] transition-colors"
                onClick={() => handleSort('interceptions')}
              >
                <div className="flex items-center justify-center gap-2">
                  Intercepts
                  {getSortIcon('interceptions')}
                </div>
              </th>
              <th
                className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)] cursor-pointer hover:text-[var(--color-text-primary)] transition-colors"
                onClick={() => handleSort('distance')}
              >
                <div className="flex items-center justify-center gap-2">
                  Distance
                  {getSortIcon('distance')}
                </div>
              </th>
              <th
                className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)] cursor-pointer hover:text-[var(--color-text-primary)] transition-colors"
                onClick={() => handleSort('rating')}
              >
                <div className="flex items-center justify-center gap-2">
                  Rating
                  {getSortIcon('rating')}
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedAndFilteredPlayers.map(player => (
              <PlayerStatsRow key={player.id} player={player} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-4 border-t border-[var(--color-border-subtle)] text-sm text-[var(--color-text-muted)] text-center">
        Showing {sortedAndFilteredPlayers.length} player{sortedAndFilteredPlayers.length !== 1 ? 's' : ''}
      </div>
    </Card>
  );
};

export default PlayerStatsTable;
