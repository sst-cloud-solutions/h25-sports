"""
Match routes blueprint for match-related API endpoints.
"""
import logging
from flask import Blueprint, jsonify, request
from typing import Dict, Any

logger = logging.getLogger(__name__)

# Blueprint will be initialized in app.py
match_bp = Blueprint('match', __name__, url_prefix='/api/match')


def create_match_routes(match_service):
    """
    Create match routes with service dependency injection.

    Args:
        match_service: MatchService instance
    """

    @match_bp.route('/info', methods=['GET'])
    def get_match_info():
        """
        Get comprehensive match information.

        Returns:
            JSON response with match info
        """
        try:
            match_info = match_service.get_match_info()
            return jsonify(match_info), 200

        except Exception as e:
            logger.error(f"Error in get_match_info: {e}")
            return jsonify({
                'error': 'Failed to retrieve match information',
                'code': 'MATCH_INFO_ERROR'
            }), 500

    @match_bp.route('/stats', methods=['GET'])
    def get_match_stats():
        """
        Get aggregate match statistics.

        Returns:
            JSON response with match stats
        """
        try:
            match_stats = match_service.get_match_stats()
            return jsonify(match_stats), 200

        except Exception as e:
            logger.error(f"Error in get_match_stats: {e}")
            return jsonify({
                'error': 'Failed to retrieve match statistics',
                'code': 'MATCH_STATS_ERROR'
            }), 500

    @match_bp.route('/minute', methods=['GET'])
    def get_current_minute():
        """
        Get current match minute.

        Returns:
            JSON response with current minute
        """
        try:
            minute = match_service.get_current_minute()
            return jsonify({'minute': minute}), 200

        except Exception as e:
            logger.error(f"Error in get_current_minute: {e}")
            return jsonify({
                'error': 'Failed to retrieve current minute',
                'code': 'MINUTE_ERROR'
            }), 500

    return match_bp
