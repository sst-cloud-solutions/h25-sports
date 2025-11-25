import React, { useState, useEffect } from 'react';
import ScoreCard from './ScoreCard';
import QuickStatsBar from './QuickStatsBar';
import PlayerStatsTable from '../player-stats/PlayerStatsTable';
import EventTimeline from '../events/EventTimeline';
import MatchStatsPanel from '../match-stats/MatchStatsPanel';
import { matchService } from '../../services/matchService';
import { playerService } from '../../services/playerService';
import { eventService } from '../../services/eventService';
import { statsService } from '../../services/statsService';
import { websocketService } from '../../services/websocketService';

const MatchDashboard = () => {
  const [matchInfo, setMatchInfo] = useState(null);
  const [matchStats, setMatchStats] = useState(null);
  const [playerStats, setPlayerStats] = useState([]);
  const [matchEvents, setMatchEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    // Fetch initial data from REST API
    const fetchData = async () => {
      setLoading(true);
      try {
        const [info, players, events, stats] = await Promise.all([
          matchService.getMatchInfo(),
          playerService.getPlayers(),
          eventService.getTimeline(),
          statsService.getOverallStats(),
        ]);

        setMatchInfo(info);
        setPlayerStats(players);
        setMatchEvents(events);
        setMatchStats(stats);
      } catch (error) {
        console.error('Error fetching match data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Connect to WebSocket for real-time updates
    const connectWebSocket = () => {
      websocketService.connect();

      websocketService.onMatchUpdate((data) => {
        console.log('Received match update:', data);
        // Update match info with new data
        if (data.home_score !== undefined && data.away_score !== undefined) {
          setMatchInfo(prev => ({
            ...prev,
            home_team: { ...prev.home_team, score: data.home_score },
            away_team: { ...prev.away_team, score: data.away_score },
            minute: data.minute,
          }));
        }
      });

      websocketService.onEventUpdate((data) => {
        console.log('Received event update:', data);
        // Add new event to timeline
        if (data.event) {
          setMatchEvents(prev => [data.event, ...prev]);
        }
      });

      setWsConnected(true);
    };

    connectWebSocket();

    // Cleanup on unmount
    return () => {
      websocketService.disconnect();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-[var(--color-brand-primary)] border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-[var(--color-text-muted)]">Loading match data...</p>
        </div>
      </div>
    );
  }

  if (!matchInfo || !matchStats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[var(--color-text-danger)]">Failed to load match data</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-app)]">
      {/* Header */}
      <header className="bg-[var(--color-bg-surface-alt)] border-b border-[var(--color-border-subtle)] sticky top-0 z-10">
        <div className="max-w-[var(--layout-page-max-width)] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-1">
                GoalGalaxy
              </h1>
              <p className="text-sm text-[var(--color-text-muted)]">
                Sports Analytics & Engagement Platform
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button className="px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors">
                Matches
              </button>
              <button className="px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors">
                Teams
              </button>
              <button className="px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors">
                Players
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[var(--layout-page-max-width)] mx-auto px-6 py-8">
        {/* Score Section */}
        <div className="mb-6">
          <ScoreCard matchInfo={matchInfo} />
        </div>

        {/* Quick Stats */}
        <div className="mb-6">
          <QuickStatsBar matchInfo={matchInfo} />
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Match Stats - Left Column */}
          <div className="lg:col-span-1">
            <MatchStatsPanel
              matchStats={matchStats}
              homeTeam={matchInfo.homeTeam.shortName}
              awayTeam={matchInfo.awayTeam.shortName}
            />
          </div>

          {/* Event Timeline - Right Columns */}
          <div className="lg:col-span-2">
            <EventTimeline events={matchEvents} />
          </div>
        </div>

        {/* Player Stats Table - Full Width */}
        <div className="mb-6">
          <PlayerStatsTable players={playerStats} />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[var(--color-bg-surface-alt)] border-t border-[var(--color-border-subtle)] mt-12">
        <div className="max-w-[var(--layout-page-max-width)] mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--color-text-muted)]">
              GoalGalaxy Sports Analytics Platform
            </p>
            <p className="text-sm text-[var(--color-text-muted)]">
              Powered by advanced match analytics
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MatchDashboard;
