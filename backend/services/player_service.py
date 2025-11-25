"""
Player service for aggregating player statistics and information.
"""
import logging
from typing import Dict, Any, List, Optional
from collections import defaultdict
from data.loader import DataLoader

logger = logging.getLogger(__name__)


class PlayerService:
    """Service for player-related operations."""

    def __init__(self, data_loader: DataLoader):
        """
        Initialize player service.

        Args:
            data_loader: DataLoader instance
        """
        self.loader = data_loader

    def get_all_players_with_stats(self) -> List[Dict[str, Any]]:
        """
        Get all players with aggregated statistics.

        Returns:
            List of player dictionaries with stats
        """
        try:
            metadata = self.loader.get_match_metadata()
            all_players = []

            # Process home team players
            for player in metadata['teams']['home_team']['players']:
                player_stats = self._aggregate_player_stats(
                    player['id'],
                    player['name'],
                    metadata['teams']['home_team']['name'],
                    player['position']
                )
                all_players.append(player_stats)

            # Process away team players
            for player in metadata['teams']['away_team']['players']:
                player_stats = self._aggregate_player_stats(
                    player['id'],
                    player['name'],
                    metadata['teams']['away_team']['name'],
                    player['position']
                )
                all_players.append(player_stats)

            return all_players

        except Exception as e:
            logger.error(f"Error getting all players: {e}")
            raise

    def get_player_by_id(self, player_id: str) -> Optional[Dict[str, Any]]:
        """
        Get detailed information for a specific player.

        Args:
            player_id: Player identifier

        Returns:
            Player dictionary with stats, or None if not found
        """
        try:
            metadata = self.loader.get_match_metadata()

            # Find player in teams
            player_info = None
            team_name = None

            for player in metadata['teams']['home_team']['players']:
                if player['id'] == player_id:
                    player_info = player
                    team_name = metadata['teams']['home_team']['name']
                    break

            if not player_info:
                for player in metadata['teams']['away_team']['players']:
                    if player['id'] == player_id:
                        player_info = player
                        team_name = metadata['teams']['away_team']['name']
                        break

            if not player_info:
                return None

            return self._aggregate_player_stats(
                player_info['id'],
                player_info['name'],
                team_name,
                player_info['position']
            )

        except Exception as e:
            logger.error(f"Error getting player {player_id}: {e}")
            raise

    def _aggregate_player_stats(
        self,
        player_id: str,
        player_name: str,
        team: str,
        position: str
    ) -> Dict[str, Any]:
        """
        Aggregate all statistics for a player from multiple feeds.

        Args:
            player_id: Player identifier
            player_name: Player name
            team: Team name
            position: Player position

        Returns:
            Aggregated player statistics
        """
        # Get all events related to this player
        player_events = self.loader.get_events_by_player(player_id)

        # Initialize stats
        stats = {
            'passes_completed': 0,
            'passes_attempted': 0,
            'pass_accuracy': 0.0,
            'shots_attempted': 0,
            'shots_on_target': 0,
            'goals': 0,
            'assists': 0,
            'tackles': 0,
            'interceptions': 0,
            'distance_km': 0.0,
            'max_speed_kmh': 0.0,
            'sprints': 0,
            'duels_won': 0,
            'duels_total': 0,
            'fouls_committed': 0,
            'fouls_suffered': 0,
        }

        # Aggregate from ball physics events
        for event in player_events['ball_physics']:
            if event.get('sub_type') == 'pass':
                if event.get('passer_id') == player_id:
                    stats['passes_attempted'] += 1
                    if event.get('pass_success', False):
                        stats['passes_completed'] += 1

            if event.get('sub_type') == 'tackle' and event.get('player_id') == player_id:
                stats['tackles'] += 1

        # Aggregate from player stats events (use latest values)
        if player_events['stats']:
            latest_stats = player_events['stats'][-1].get('stats', {})
            stats['distance_km'] = latest_stats.get('distance_run_km', 0.0)
            stats['max_speed_kmh'] = latest_stats.get('max_speed_kmh', 0.0)
            stats['sprints'] = latest_stats.get('sprints_count', 0)
            stats['tackles'] = latest_stats.get('tackles_won', stats['tackles'])
            stats['interceptions'] = latest_stats.get('interceptions', 0)
            stats['duels_won'] = latest_stats.get('duels_won', 0)
            stats['duels_total'] = latest_stats.get('duels_total', 0)
            stats['fouls_committed'] = latest_stats.get('fouls_committed', 0)
            stats['fouls_suffered'] = latest_stats.get('fouls_suffered', 0)

        # Aggregate from scoring events
        for event in player_events['scoring']:
            if event.get('player_id') == player_id:
                stats['shots_attempted'] += 1
                if event.get('outcome') in ['goal', 'saved']:
                    stats['shots_on_target'] += 1
                if event.get('outcome') == 'goal':
                    stats['goals'] += 1

        # Check for assists in match metadata
        metadata = self.loader.get_match_metadata()
        for goal in metadata.get('match_events', {}).get('goals', []):
            if goal.get('assist') == player_name:
                stats['assists'] += 1

        # Calculate pass accuracy
        if stats['passes_attempted'] > 0:
            stats['pass_accuracy'] = round(
                (stats['passes_completed'] / stats['passes_attempted']) * 100,
                1
            )

        return {
            'player_id': player_id,
            'name': player_name,
            'team': team,
            'position': position,
            'stats': stats
        }

    def get_top_performers(self, metric: str = 'goals', limit: int = 5) -> List[Dict[str, Any]]:
        """
        Get top performing players by a specific metric.

        Args:
            metric: Metric to sort by (goals, assists, passes_completed, etc.)
            limit: Number of players to return

        Returns:
            List of top performers
        """
        try:
            all_players = self.get_all_players_with_stats()

            # Sort by metric
            sorted_players = sorted(
                all_players,
                key=lambda p: p['stats'].get(metric, 0),
                reverse=True
            )

            return sorted_players[:limit]

        except Exception as e:
            logger.error(f"Error getting top performers: {e}")
            raise

    def get_team_players(self, team_name: str) -> List[Dict[str, Any]]:
        """
        Get all players from a specific team.

        Args:
            team_name: Team name

        Returns:
            List of player dictionaries
        """
        try:
            all_players = self.get_all_players_with_stats()
            return [p for p in all_players if p['team'] == team_name]

        except Exception as e:
            logger.error(f"Error getting team players: {e}")
            raise
