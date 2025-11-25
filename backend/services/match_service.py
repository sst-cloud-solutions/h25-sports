"""
Match service for aggregating match information and statistics.
"""
import logging
from typing import Dict, Any, Optional
from data.loader import DataLoader

logger = logging.getLogger(__name__)


class MatchService:
    """Service for match-related operations."""

    def __init__(self, data_loader: DataLoader):
        """
        Initialize match service.

        Args:
            data_loader: DataLoader instance
        """
        self.loader = data_loader

    def get_match_info(self) -> Dict[str, Any]:
        """
        Get comprehensive match information including teams, players, and score.

        Returns:
            Dictionary with match information
        """
        try:
            metadata = self.loader.get_match_metadata()

            return {
                'match_id': metadata.get('match_id'),
                'series': metadata.get('series'),
                'match_number': metadata.get('match_number'),
                'date': metadata.get('date'),
                'time': metadata.get('time'),
                'venue': metadata.get('venue'),
                'city': metadata.get('city'),
                'country': metadata.get('country'),
                'attendance': metadata.get('attendance'),
                'referee': metadata.get('referee'),
                'home_team': {
                    'name': metadata['teams']['home_team']['name'],
                    'short_name': metadata['teams']['home_team']['short_name'],
                    'manager': metadata['teams']['home_team']['manager'],
                    'formation': metadata['teams']['home_team']['formation'],
                    'score': metadata['result']['home_score'],
                    'players': metadata['teams']['home_team']['players']
                },
                'away_team': {
                    'name': metadata['teams']['away_team']['name'],
                    'short_name': metadata['teams']['away_team']['short_name'],
                    'manager': metadata['teams']['away_team']['manager'],
                    'formation': metadata['teams']['away_team']['formation'],
                    'score': metadata['result']['away_score'],
                    'players': metadata['teams']['away_team']['players']
                },
                'status': metadata['result']['status'],
                'winner': metadata['result'].get('winner'),
                'match_duration': metadata.get('match_duration', {})
            }

        except Exception as e:
            logger.error(f"Error getting match info: {e}")
            raise

    def get_match_stats(self) -> Dict[str, Any]:
        """
        Get aggregated match statistics.

        Returns:
            Dictionary with match statistics
        """
        try:
            metadata = self.loader.get_match_metadata()
            match_stats = metadata.get('result', {}).get('match_stats', {})

            # Get additional calculated stats
            ball_events = self.loader.get_ball_physics_events()
            scoring_events = self.loader.get_scoring_events()

            # Calculate possession from pass events
            home_passes = sum(1 for e in ball_events
                            if e.get('sub_type') == 'pass'
                            and e.get('possession_team') == metadata['teams']['home_team']['name'])
            away_passes = sum(1 for e in ball_events
                            if e.get('sub_type') == 'pass'
                            and e.get('possession_team') == metadata['teams']['away_team']['name'])

            total_passes = home_passes + away_passes
            possession_home = round((home_passes / total_passes * 100), 1) if total_passes > 0 else 50
            possession_away = round(100 - possession_home, 1)

            # Count shots from scoring feed
            home_shots = sum(1 for e in scoring_events
                           if e.get('team') == metadata['teams']['home_team']['name'])
            away_shots = sum(1 for e in scoring_events
                           if e.get('team') == metadata['teams']['away_team']['name'])

            # Shots on target
            home_shots_on_target = sum(1 for e in scoring_events
                                      if e.get('team') == metadata['teams']['home_team']['name']
                                      and e.get('outcome') in ['goal', 'saved'])
            away_shots_on_target = sum(1 for e in scoring_events
                                      if e.get('team') == metadata['teams']['away_team']['name']
                                      and e.get('outcome') in ['goal', 'saved'])

            return {
                'possession': {
                    'home': possession_home,
                    'away': possession_away
                },
                'shots': {
                    'home': home_shots,
                    'away': away_shots
                },
                'shots_on_target': {
                    'home': home_shots_on_target,
                    'away': away_shots_on_target
                },
                'corners': match_stats.get('corners', {'home': 0, 'away': 0}),
                'fouls': match_stats.get('fouls', {'home': 0, 'away': 0}),
                'yellow_cards': match_stats.get('yellow_cards', {'home': 0, 'away': 0}),
                'red_cards': match_stats.get('red_cards', {'home': 0, 'away': 0}),
                'offsides': match_stats.get('offsides', {'home': 0, 'away': 0}),
                'pass_accuracy': self._calculate_pass_accuracy()
            }

        except Exception as e:
            logger.error(f"Error getting match stats: {e}")
            raise

    def _calculate_pass_accuracy(self) -> Dict[str, float]:
        """
        Calculate pass accuracy for both teams.

        Returns:
            Dictionary with home and away pass accuracy
        """
        try:
            metadata = self.loader.get_match_metadata()
            ball_events = self.loader.get_ball_physics_events()

            home_team = metadata['teams']['home_team']['name']
            away_team = metadata['teams']['away_team']['name']

            # Count successful and total passes
            home_passes_total = 0
            home_passes_success = 0
            away_passes_total = 0
            away_passes_success = 0

            for event in ball_events:
                if event.get('sub_type') == 'pass':
                    if event.get('possession_team') == home_team:
                        home_passes_total += 1
                        if event.get('pass_success', False):
                            home_passes_success += 1
                    elif event.get('possession_team') == away_team:
                        away_passes_total += 1
                        if event.get('pass_success', False):
                            away_passes_success += 1

            home_accuracy = round((home_passes_success / home_passes_total * 100), 1) if home_passes_total > 0 else 0
            away_accuracy = round((away_passes_success / away_passes_total * 100), 1) if away_passes_total > 0 else 0

            return {
                'home': home_accuracy,
                'away': away_accuracy
            }

        except Exception as e:
            logger.error(f"Error calculating pass accuracy: {e}")
            return {'home': 0, 'away': 0}

    def get_current_minute(self) -> int:
        """
        Get the current match minute (for live simulation).

        Returns:
            Current minute
        """
        try:
            metadata = self.loader.get_match_metadata()
            return metadata.get('match_duration', {}).get('total_minutes', 90)
        except Exception as e:
            logger.error(f"Error getting current minute: {e}")
            return 90
