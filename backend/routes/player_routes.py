"""
Player routes blueprint for player-related API endpoints.
"""
import logging
from flask import Blueprint, jsonify, request

logger = logging.getLogger(__name__)

player_bp = Blueprint('player', __name__, url_prefix='/api/players')


def create_player_routes(player_service):
    """
    Create player routes with service dependency injection.

    Args:
        player_service: PlayerService instance
    """

    @player_bp.route('/list', methods=['GET'])
    def get_all_players():
        """
        Get all players with statistics.

        Query Parameters:
            team: Filter by team name (optional)
            sort_by: Sort metric (optional, default: name)
            limit: Maximum number of players (optional)

        Returns:
            JSON response with player list
        """
        try:
            team = request.args.get('team')
            sort_by = request.args.get('sort_by', 'name')
            limit = request.args.get('limit', type=int)

            # Get all players
            if team:
                players = player_service.get_team_players(team)
            else:
                players = player_service.get_all_players_with_stats()

            # Sort if requested
            if sort_by != 'name':
                players = sorted(
                    players,
                    key=lambda p: p['stats'].get(sort_by, 0),
                    reverse=True
                )
            else:
                players = sorted(players, key=lambda p: p['name'])

            # Apply limit if specified
            if limit:
                players = players[:limit]

            return jsonify({
                'players': players,
                'count': len(players)
            }), 200

        except Exception as e:
            logger.error(f"Error in get_all_players: {e}")
            return jsonify({
                'error': 'Failed to retrieve players',
                'code': 'PLAYERS_LIST_ERROR'
            }), 500

    @player_bp.route('/<player_id>', methods=['GET'])
    def get_player(player_id: str):
        """
        Get detailed information for a specific player.

        Args:
            player_id: Player identifier

        Returns:
            JSON response with player details
        """
        try:
            player = player_service.get_player_by_id(player_id)

            if not player:
                return jsonify({
                    'error': f'Player not found: {player_id}',
                    'code': 'PLAYER_NOT_FOUND'
                }), 404

            return jsonify(player), 200

        except Exception as e:
            logger.error(f"Error in get_player: {e}")
            return jsonify({
                'error': 'Failed to retrieve player information',
                'code': 'PLAYER_ERROR'
            }), 500

    @player_bp.route('/top/<metric>', methods=['GET'])
    def get_top_performers(metric: str):
        """
        Get top performing players by metric.

        Args:
            metric: Performance metric (goals, assists, passes_completed, etc.)

        Query Parameters:
            limit: Number of players to return (default: 5)

        Returns:
            JSON response with top performers
        """
        try:
            limit = request.args.get('limit', default=5, type=int)
            top_players = player_service.get_top_performers(metric, limit)

            return jsonify({
                'metric': metric,
                'players': top_players
            }), 200

        except Exception as e:
            logger.error(f"Error in get_top_performers: {e}")
            return jsonify({
                'error': 'Failed to retrieve top performers',
                'code': 'TOP_PERFORMERS_ERROR'
            }), 500

    @player_bp.route('/team/<team_name>', methods=['GET'])
    def get_team_players(team_name: str):
        """
        Get all players from a specific team.

        Args:
            team_name: Team name

        Returns:
            JSON response with team players
        """
        try:
            players = player_service.get_team_players(team_name)

            return jsonify({
                'team': team_name,
                'players': players,
                'count': len(players)
            }), 200

        except Exception as e:
            logger.error(f"Error in get_team_players: {e}")
            return jsonify({
                'error': 'Failed to retrieve team players',
                'code': 'TEAM_PLAYERS_ERROR'
            }), 500

    return player_bp
