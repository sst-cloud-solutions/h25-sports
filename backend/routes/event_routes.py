"""
Event routes blueprint for event-related API endpoints.
"""
import logging
from flask import Blueprint, jsonify, request

logger = logging.getLogger(__name__)

event_bp = Blueprint('event', __name__, url_prefix='/api/events')


def create_event_routes(event_service):
    """
    Create event routes with service dependency injection.

    Args:
        event_service: EventService instance
    """

    @event_bp.route('/timeline', methods=['GET'])
    def get_timeline():
        """
        Get chronological timeline of match events.

        Query Parameters:
            start: Start minute (default: 0)
            end: End minute (default: 90)

        Returns:
            JSON response with timeline events
        """
        try:
            start_minute = request.args.get('start', default=0, type=int)
            end_minute = request.args.get('end', default=90, type=int)

            timeline = event_service.get_timeline(start_minute, end_minute)

            return jsonify({
                'timeline': timeline,
                'count': len(timeline),
                'range': {
                    'start': start_minute,
                    'end': end_minute
                }
            }), 200

        except Exception as e:
            logger.error(f"Error in get_timeline: {e}")
            return jsonify({
                'error': 'Failed to retrieve timeline',
                'code': 'TIMELINE_ERROR'
            }), 500

    @event_bp.route('/goals', methods=['GET'])
    def get_goals():
        """
        Get all goals from the match.

        Returns:
            JSON response with goals
        """
        try:
            goals = event_service.get_goals()

            return jsonify({
                'goals': goals,
                'count': len(goals)
            }), 200

        except Exception as e:
            logger.error(f"Error in get_goals: {e}")
            return jsonify({
                'error': 'Failed to retrieve goals',
                'code': 'GOALS_ERROR'
            }), 500

    @event_bp.route('/cards', methods=['GET'])
    def get_cards():
        """
        Get all cards from the match.

        Returns:
            JSON response with cards
        """
        try:
            cards = event_service.get_cards()

            return jsonify({
                'cards': cards,
                'count': len(cards)
            }), 200

        except Exception as e:
            logger.error(f"Error in get_cards: {e}")
            return jsonify({
                'error': 'Failed to retrieve cards',
                'code': 'CARDS_ERROR'
            }), 500

    @event_bp.route('/substitutions', methods=['GET'])
    def get_substitutions():
        """
        Get all substitutions from the match.

        Returns:
            JSON response with substitutions
        """
        try:
            substitutions = event_service.get_substitutions()

            return jsonify({
                'substitutions': substitutions,
                'count': len(substitutions)
            }), 200

        except Exception as e:
            logger.error(f"Error in get_substitutions: {e}")
            return jsonify({
                'error': 'Failed to retrieve substitutions',
                'code': 'SUBSTITUTIONS_ERROR'
            }), 500

    @event_bp.route('/key-moments', methods=['GET'])
    def get_key_moments():
        """
        Get key moments from the match.

        Query Parameters:
            limit: Maximum number of moments (default: 10)

        Returns:
            JSON response with key moments
        """
        try:
            limit = request.args.get('limit', default=10, type=int)
            moments = event_service.get_key_moments(limit)

            return jsonify({
                'key_moments': moments,
                'count': len(moments)
            }), 200

        except Exception as e:
            logger.error(f"Error in get_key_moments: {e}")
            return jsonify({
                'error': 'Failed to retrieve key moments',
                'code': 'KEY_MOMENTS_ERROR'
            }), 500

    @event_bp.route('/minute/<int:minute>', methods=['GET'])
    def get_events_by_minute(minute: int):
        """
        Get all events from a specific minute.

        Args:
            minute: Match minute

        Returns:
            JSON response with events
        """
        try:
            events = event_service.get_events_by_minute(minute)

            return jsonify({
                'minute': minute,
                'events': events,
                'count': len(events)
            }), 200

        except Exception as e:
            logger.error(f"Error in get_events_by_minute: {e}")
            return jsonify({
                'error': 'Failed to retrieve events',
                'code': 'MINUTE_EVENTS_ERROR'
            }), 500

    @event_bp.route('/commentary', methods=['GET'])
    def get_commentary():
        """
        Get match commentary.

        Query Parameters:
            limit: Maximum number of commentary items (default: 20)

        Returns:
            JSON response with commentary
        """
        try:
            limit = request.args.get('limit', default=20, type=int)
            commentary = event_service.get_commentary(limit)

            return jsonify({
                'commentary': commentary,
                'count': len(commentary)
            }), 200

        except Exception as e:
            logger.error(f"Error in get_commentary: {e}")
            return jsonify({
                'error': 'Failed to retrieve commentary',
                'code': 'COMMENTARY_ERROR'
            }), 500

    return event_bp
