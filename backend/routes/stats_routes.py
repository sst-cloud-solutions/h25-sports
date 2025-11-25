"""
Statistics routes blueprint for stats-related API endpoints.
"""
import logging
from flask import Blueprint, jsonify

logger = logging.getLogger(__name__)

stats_bp = Blueprint('stats', __name__, url_prefix='/api/stats')


def create_stats_routes(stats_service):
    """
    Create stats routes with service dependency injection.

    Args:
        stats_service: StatsService instance
    """

    @stats_bp.route('/overall', methods=['GET'])
    def get_overall_stats():
        """
        Get comprehensive match statistics.

        Returns:
            JSON response with overall stats
        """
        try:
            stats = stats_service.get_overall_stats()
            return jsonify(stats), 200

        except Exception as e:
            logger.error(f"Error in get_overall_stats: {e}")
            return jsonify({
                'error': 'Failed to retrieve overall statistics',
                'code': 'OVERALL_STATS_ERROR'
            }), 500

    @stats_bp.route('/comparison', methods=['GET'])
    def get_team_comparison():
        """
        Get side-by-side team comparison statistics.

        Returns:
            JSON response with team comparison
        """
        try:
            comparison = stats_service.get_team_comparison()
            return jsonify(comparison), 200

        except Exception as e:
            logger.error(f"Error in get_team_comparison: {e}")
            return jsonify({
                'error': 'Failed to retrieve team comparison',
                'code': 'TEAM_COMPARISON_ERROR'
            }), 500

    return stats_bp
