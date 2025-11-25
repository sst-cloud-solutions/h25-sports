"""
Event service for managing match events and timeline.
"""
import logging
from typing import Dict, Any, List, Optional
from data.loader import DataLoader

logger = logging.getLogger(__name__)


class EventService:
    """Service for event-related operations."""

    def __init__(self, data_loader: DataLoader):
        """
        Initialize event service.

        Args:
            data_loader: DataLoader instance
        """
        self.loader = data_loader

    def get_timeline(self, start_minute: int = 0, end_minute: int = 90) -> List[Dict[str, Any]]:
        """
        Get chronological timeline of major match events.

        Args:
            start_minute: Start minute (inclusive)
            end_minute: End minute (inclusive)

        Returns:
            List of timeline events sorted by minute
        """
        try:
            metadata = self.loader.get_match_metadata()
            timeline = []

            # Add goals
            for goal in metadata.get('match_events', {}).get('goals', []):
                minute = goal.get('minute', 0)
                if start_minute <= minute <= end_minute:
                    timeline.append({
                        'minute': minute,
                        'type': 'goal',
                        'team': goal.get('team'),
                        'player': goal.get('scorer'),
                        'assist': goal.get('assist'),
                        'description': f"GOAL! {goal.get('scorer')} ({goal.get('team')})"
                    })

            # Add cards
            for card in metadata.get('match_events', {}).get('cards', []):
                minute = card.get('minute', 0)
                if start_minute <= minute <= end_minute:
                    card_type = card.get('type', 'yellow').upper()
                    timeline.append({
                        'minute': minute,
                        'type': 'card',
                        'card_type': card.get('type'),
                        'team': card.get('team'),
                        'player': card.get('player'),
                        'reason': card.get('reason'),
                        'description': f"{card_type} CARD - {card.get('player')} ({card.get('reason')})"
                    })

            # Add substitutions
            for sub in metadata.get('match_events', {}).get('substitutions', []):
                minute = sub.get('minute', 0)
                if start_minute <= minute <= end_minute:
                    timeline.append({
                        'minute': minute,
                        'type': 'substitution',
                        'team': sub.get('team'),
                        'player_off': sub.get('player_off'),
                        'player_on': sub.get('player_on'),
                        'description': f"SUB - {sub.get('player_on')} ON for {sub.get('player_off')}"
                    })

            # Add significant commentary events
            commentary_events = self.loader.get_commentary_events()
            for event in commentary_events:
                minute = int(event.get('minute', 0))
                if start_minute <= minute <= end_minute:
                    commentary_type = event.get('sub_type', '')
                    if commentary_type in ['goal_description', 'major_chance', 'key_moment']:
                        timeline.append({
                            'minute': minute,
                            'type': 'commentary',
                            'commentary_type': commentary_type,
                            'description': event.get('commentary_text', ''),
                            'commentator': event.get('commentator', 'Unknown')
                        })

            # Sort by minute
            timeline.sort(key=lambda x: x['minute'])

            return timeline

        except Exception as e:
            logger.error(f"Error getting timeline: {e}")
            raise

    def get_goals(self) -> List[Dict[str, Any]]:
        """
        Get all goals from the match.

        Returns:
            List of goal events
        """
        try:
            metadata = self.loader.get_match_metadata()
            scoring_events = self.loader.get_scoring_events()

            goals = []

            for goal in metadata.get('match_events', {}).get('goals', []):
                # Find detailed scoring event
                goal_detail = None
                for event in scoring_events:
                    if (event.get('outcome') == 'goal' and
                        event.get('player_name') == goal.get('scorer') and
                        abs(event.get('minute', 0) - goal.get('minute', 0)) < 1):
                        goal_detail = event
                        break

                goal_data = {
                    'minute': goal.get('minute'),
                    'scorer': goal.get('scorer'),
                    'team': goal.get('team'),
                    'assist': goal.get('assist'),
                }

                # Add detailed shot information if available
                if goal_detail and 'shot_details' in goal_detail:
                    shot = goal_detail['shot_details']
                    goal_data.update({
                        'shot_type': shot.get('shot_type'),
                        'body_part': shot.get('body_part'),
                        'distance': shot.get('distance_from_goal'),
                        'speed_kmh': shot.get('shot_speed_kmh'),
                        'shot_quality': shot.get('shot_quality_score'),
                    })

                goals.append(goal_data)

            return goals

        except Exception as e:
            logger.error(f"Error getting goals: {e}")
            raise

    def get_cards(self) -> List[Dict[str, Any]]:
        """
        Get all cards (yellow and red) from the match.

        Returns:
            List of card events
        """
        try:
            metadata = self.loader.get_match_metadata()
            referee_events = self.loader.get_referee_events()

            cards = []

            for card in metadata.get('match_events', {}).get('cards', []):
                # Find detailed referee decision
                card_detail = None
                for event in referee_events:
                    decision = event.get('decision', {})
                    if (decision.get('card_given') and
                        event.get('foul_details', {}).get('fouling_player_name') == card.get('player')):
                        card_detail = event
                        break

                card_data = {
                    'minute': card.get('minute'),
                    'player': card.get('player'),
                    'team': card.get('team'),
                    'type': card.get('type'),
                    'reason': card.get('reason'),
                }

                # Add detailed foul information if available
                if card_detail and 'foul_details' in card_detail:
                    foul = card_detail['foul_details']
                    card_data.update({
                        'foul_type': foul.get('foul_type'),
                        'fouled_player': foul.get('fouled_player_name'),
                        'severity': foul.get('foul_severity'),
                    })

                cards.append(card_data)

            return cards

        except Exception as e:
            logger.error(f"Error getting cards: {e}")
            raise

    def get_substitutions(self) -> List[Dict[str, Any]]:
        """
        Get all substitutions from the match.

        Returns:
            List of substitution events
        """
        try:
            metadata = self.loader.get_match_metadata()
            return metadata.get('match_events', {}).get('substitutions', [])

        except Exception as e:
            logger.error(f"Error getting substitutions: {e}")
            raise

    def get_key_moments(self, limit: int = 10) -> List[Dict[str, Any]]:
        """
        Get key moments from the match (goals, cards, major chances).

        Args:
            limit: Maximum number of moments to return

        Returns:
            List of key moment events
        """
        try:
            timeline = self.get_timeline()

            # Filter for key moment types
            key_types = ['goal', 'card', 'substitution']
            key_moments = [
                event for event in timeline
                if event.get('type') in key_types or
                event.get('commentary_type') == 'major_chance'
            ]

            return key_moments[:limit]

        except Exception as e:
            logger.error(f"Error getting key moments: {e}")
            raise

    def get_events_by_minute(self, minute: int) -> List[Dict[str, Any]]:
        """
        Get all events that occurred in a specific minute.

        Args:
            minute: Match minute

        Returns:
            List of events
        """
        try:
            return self.loader.get_events_by_minute_range(minute, minute)

        except Exception as e:
            logger.error(f"Error getting events for minute {minute}: {e}")
            raise

    def get_commentary(self, limit: int = 20) -> List[Dict[str, Any]]:
        """
        Get match commentary events.

        Args:
            limit: Maximum number of commentary items to return

        Returns:
            List of commentary events
        """
        try:
            commentary_events = self.loader.get_commentary_events()

            # Sort by minute (most recent first)
            sorted_commentary = sorted(
                commentary_events,
                key=lambda x: x.get('minute', 0),
                reverse=True
            )

            return [{
                'minute': event.get('minute'),
                'type': event.get('sub_type'),
                'text': event.get('commentary_text'),
                'commentator': event.get('commentator'),
                'team': event.get('team_mentioned')
            } for event in sorted_commentary[:limit]]

        except Exception as e:
            logger.error(f"Error getting commentary: {e}")
            raise
