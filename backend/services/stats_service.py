"""
Statistics service for match-level aggregate statistics.
"""
import logging
from typing import Dict, Any, List
from data.loader import DataLoader

logger = logging.getLogger(__name__)


class StatsService:
    """Service for statistics-related operations."""

    def __init__(self, data_loader: DataLoader):
        """
        Initialize stats service.

        Args:
            data_loader: DataLoader instance
        """
        self.loader = data_loader

    def get_overall_stats(self) -> Dict[str, Any]:
        """
        Get comprehensive match statistics.

        Returns:
            Dictionary with overall match stats
        """
        try:
            metadata = self.loader.get_match_metadata()
            ball_events = self.loader.get_ball_physics_events()
            scoring_events = self.loader.get_scoring_events()
            referee_events = self.loader.get_referee_events()

            home_team = metadata['teams']['home_team']['name']
            away_team = metadata['teams']['away_team']['name']

            # Calculate possession
            possession = self._calculate_possession(ball_events, home_team, away_team)

            # Calculate shots
            shots = self._calculate_shots(scoring_events, home_team, away_team)

            # Calculate fouls
            fouls = self._calculate_fouls(referee_events, home_team, away_team)

            # Calculate passes
            passes = self._calculate_passes(ball_events, home_team, away_team)

            # Get tackles and interceptions
            tackles = self._calculate_tackles(ball_events, home_team, away_team)

            return {
                'possession': possession,
                'shots': shots,
                'passes': passes,
                'fouls': fouls,
                'tackles': tackles,
                'corners': metadata['result']['match_stats'].get('corners', {'home': 0, 'away': 0}),
                'offsides': metadata['result']['match_stats'].get('offsides', {'home': 0, 'away': 0}),
                'yellow_cards': metadata['result']['match_stats'].get('yellow_cards', {'home': 0, 'away': 0}),
                'red_cards': metadata['result']['match_stats'].get('red_cards', {'home': 0, 'away': 0}),
            }

        except Exception as e:
            logger.error(f"Error getting overall stats: {e}")
            raise

    def _calculate_possession(
        self,
        ball_events: List[Dict],
        home_team: str,
        away_team: str
    ) -> Dict[str, float]:
        """Calculate possession percentage."""
        home_touches = sum(1 for e in ball_events if e.get('possession_team') == home_team)
        away_touches = sum(1 for e in ball_events if e.get('possession_team') == away_team)

        total_touches = home_touches + away_touches
        if total_touches == 0:
            return {'home': 50.0, 'away': 50.0}

        home_pct = round((home_touches / total_touches) * 100, 1)
        away_pct = round(100 - home_pct, 1)

        return {'home': home_pct, 'away': away_pct}

    def _calculate_shots(
        self,
        scoring_events: List[Dict],
        home_team: str,
        away_team: str
    ) -> Dict[str, Any]:
        """Calculate shot statistics."""
        home_shots = [e for e in scoring_events if e.get('team') == home_team]
        away_shots = [e for e in scoring_events if e.get('team') == away_team]

        home_on_target = sum(1 for e in home_shots if e.get('outcome') in ['goal', 'saved'])
        away_on_target = sum(1 for e in away_shots if e.get('outcome') in ['goal', 'saved'])

        home_goals = sum(1 for e in home_shots if e.get('outcome') == 'goal')
        away_goals = sum(1 for e in away_shots if e.get('outcome') == 'goal')

        return {
            'total': {'home': len(home_shots), 'away': len(away_shots)},
            'on_target': {'home': home_on_target, 'away': away_on_target},
            'off_target': {
                'home': len(home_shots) - home_on_target,
                'away': len(away_shots) - away_on_target
            },
            'goals': {'home': home_goals, 'away': away_goals},
            'conversion_rate': {
                'home': round((home_goals / len(home_shots) * 100), 1) if home_shots else 0,
                'away': round((away_goals / len(away_shots) * 100), 1) if away_shots else 0
            }
        }

    def _calculate_passes(
        self,
        ball_events: List[Dict],
        home_team: str,
        away_team: str
    ) -> Dict[str, Any]:
        """Calculate passing statistics."""
        home_passes = [e for e in ball_events
                      if e.get('sub_type') == 'pass' and e.get('possession_team') == home_team]
        away_passes = [e for e in ball_events
                      if e.get('sub_type') == 'pass' and e.get('possession_team') == away_team]

        home_completed = sum(1 for e in home_passes if e.get('pass_success', False))
        away_completed = sum(1 for e in away_passes if e.get('pass_success', False))

        return {
            'total': {'home': len(home_passes), 'away': len(away_passes)},
            'completed': {'home': home_completed, 'away': away_completed},
            'accuracy': {
                'home': round((home_completed / len(home_passes) * 100), 1) if home_passes else 0,
                'away': round((away_completed / len(away_passes) * 100), 1) if away_passes else 0
            }
        }

    def _calculate_fouls(
        self,
        referee_events: List[Dict],
        home_team: str,
        away_team: str
    ) -> Dict[str, int]:
        """Calculate foul statistics."""
        home_fouls = 0
        away_fouls = 0

        for event in referee_events:
            if event.get('sub_type') == 'foul_committed':
                foul_details = event.get('foul_details', {})
                fouling_player_team = None

                # Determine team from player (we'd need to cross-reference with metadata)
                # For now, use a simpler approach
                metadata = self.loader.get_match_metadata()
                fouling_player_id = foul_details.get('fouling_player_id')

                # Check home team
                for player in metadata['teams']['home_team']['players']:
                    if player['id'] == fouling_player_id:
                        home_fouls += 1
                        break
                else:
                    # Check away team
                    for player in metadata['teams']['away_team']['players']:
                        if player['id'] == fouling_player_id:
                            away_fouls += 1
                            break

        return {'home': home_fouls, 'away': away_fouls}

    def _calculate_tackles(
        self,
        ball_events: List[Dict],
        home_team: str,
        away_team: str
    ) -> Dict[str, int]:
        """Calculate tackle statistics."""
        tackles = [e for e in ball_events if e.get('sub_type') == 'tackle']

        home_tackles = 0
        away_tackles = 0

        metadata = self.loader.get_match_metadata()

        for tackle in tackles:
            player_id = tackle.get('player_id')

            # Check which team
            for player in metadata['teams']['home_team']['players']:
                if player['id'] == player_id:
                    home_tackles += 1
                    break
            else:
                for player in metadata['teams']['away_team']['players']:
                    if player['id'] == player_id:
                        away_tackles += 1
                        break

        return {'home': home_tackles, 'away': away_tackles}

    def get_team_comparison(self) -> Dict[str, Any]:
        """
        Get side-by-side team comparison statistics.

        Returns:
            Dictionary with team comparison data
        """
        try:
            overall_stats = self.get_overall_stats()
            metadata = self.loader.get_match_metadata()

            return {
                'home_team': {
                    'name': metadata['teams']['home_team']['name'],
                    'score': metadata['result']['home_score'],
                    'stats': {
                        'possession': overall_stats['possession']['home'],
                        'shots': overall_stats['shots']['total']['home'],
                        'shots_on_target': overall_stats['shots']['on_target']['home'],
                        'passes': overall_stats['passes']['total']['home'],
                        'pass_accuracy': overall_stats['passes']['accuracy']['home'],
                        'fouls': overall_stats['fouls']['home'],
                        'tackles': overall_stats['tackles']['home'],
                        'corners': overall_stats['corners']['home'],
                        'yellow_cards': overall_stats['yellow_cards']['home'],
                        'red_cards': overall_stats['red_cards']['home'],
                    }
                },
                'away_team': {
                    'name': metadata['teams']['away_team']['name'],
                    'score': metadata['result']['away_score'],
                    'stats': {
                        'possession': overall_stats['possession']['away'],
                        'shots': overall_stats['shots']['total']['away'],
                        'shots_on_target': overall_stats['shots']['on_target']['away'],
                        'passes': overall_stats['passes']['total']['away'],
                        'pass_accuracy': overall_stats['passes']['accuracy']['away'],
                        'fouls': overall_stats['fouls']['away'],
                        'tackles': overall_stats['tackles']['away'],
                        'corners': overall_stats['corners']['away'],
                        'yellow_cards': overall_stats['yellow_cards']['away'],
                        'red_cards': overall_stats['red_cards']['away'],
                    }
                }
            }

        except Exception as e:
            logger.error(f"Error getting team comparison: {e}")
            raise
