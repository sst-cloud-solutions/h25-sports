"""
Flask application with SocketIO for Sports Analytics Platform.
Provides REST API endpoints and WebSocket support for real-time updates.
"""
# Monkey patch MUST be first before any imports
import eventlet
eventlet.monkey_patch()

import logging
import sys
from pathlib import Path
from flask import Flask, jsonify
from flask_cors import CORS
from flask_socketio import SocketIO, emit, join_room, leave_room

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent))

from config import Config
from data.loader import get_data_loader
from services.match_service import MatchService
from services.player_service import PlayerService
from services.event_service import EventService
from services.stats_service import StatsService
from routes.match_routes import create_match_routes, match_bp
from routes.player_routes import create_player_routes, player_bp
from routes.event_routes import create_event_routes, event_bp
from routes.stats_routes import create_stats_routes, stats_bp

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


def create_app(config_class=Config) -> tuple[Flask, SocketIO]:
    """
    Application factory pattern for Flask app creation.

    Args:
        config_class: Configuration class to use

    Returns:
        Tuple of (Flask app, SocketIO instance)
    """
    logger.info("Creating Flask application...")

    # Initialize Flask app
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Validate configuration
    if not config_class.validate():
        logger.error("Configuration validation failed")
        sys.exit(1)

    # Enable CORS
    CORS(app, resources={
        r"/api/*": {
            "origins": config_class.CORS_ORIGINS,
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })
    logger.info(f"CORS enabled for origins: {config_class.CORS_ORIGINS}")

    # Initialize SocketIO
    socketio = SocketIO(
        app,
        cors_allowed_origins=config_class.SOCKETIO_CORS_ALLOWED_ORIGINS,
        async_mode=config_class.SOCKETIO_ASYNC_MODE,
        ping_timeout=config_class.SOCKETIO_PING_TIMEOUT,
        ping_interval=config_class.SOCKETIO_PING_INTERVAL,
        logger=True,
        engineio_logger=False
    )
    logger.info("SocketIO initialized")

    # Load data
    logger.info("Loading data files...")
    data_loader = get_data_loader(config_class.DATA_FILES)
    if not data_loader.load_all():
        logger.error("Failed to load data files")
        sys.exit(1)
    logger.info("Data loaded successfully")

    # Initialize services
    match_service = MatchService(data_loader)
    player_service = PlayerService(data_loader)
    event_service = EventService(data_loader)
    stats_service = StatsService(data_loader)
    logger.info("Services initialized")

    # Register blueprints
    create_match_routes(match_service)
    create_player_routes(player_service)
    create_event_routes(event_service)
    create_stats_routes(stats_service)

    app.register_blueprint(match_bp)
    app.register_blueprint(player_bp)
    app.register_blueprint(event_bp)
    app.register_blueprint(stats_bp)
    logger.info("Blueprints registered")

    # Root endpoint
    @app.route('/')
    def index():
        """Root endpoint."""
        return jsonify({
            'message': 'Sports Analytics Platform API',
            'version': '1.0.0',
            'endpoints': {
                'match': '/api/match/info',
                'players': '/api/players/list',
                'events': '/api/events/timeline',
                'stats': '/api/stats/overall',
                'websocket': 'ws://localhost:5000'
            }
        }), 200

    # Health check endpoint
    @app.route('/health')
    def health():
        """Health check endpoint."""
        return jsonify({'status': 'healthy'}), 200

    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        """Handle 404 errors."""
        return jsonify({
            'error': 'Endpoint not found',
            'code': 'NOT_FOUND'
        }), 404

    @app.errorhandler(500)
    def internal_error(error):
        """Handle 500 errors."""
        logger.error(f"Internal server error: {error}")
        return jsonify({
            'error': 'Internal server error',
            'code': 'INTERNAL_ERROR'
        }), 500

    # WebSocket event handlers
    setup_websocket_handlers(socketio, match_service, event_service, stats_service, config_class)

    logger.info("Flask application created successfully")
    return app, socketio


def setup_websocket_handlers(socketio, match_service, event_service, stats_service, config):
    """
    Setup WebSocket event handlers.

    Args:
        socketio: SocketIO instance
        match_service: MatchService instance
        event_service: EventService instance
        stats_service: StatsService instance
        config: Configuration class
    """

    @socketio.on('connect')
    def handle_connect():
        """Handle client connection."""
        logger.info(f"Client connected")
        emit('connection_response', {
            'status': 'connected',
            'message': 'Successfully connected to Sports Analytics Platform'
        })

    @socketio.on('disconnect')
    def handle_disconnect():
        """Handle client disconnection."""
        logger.info(f"Client disconnected")

    @socketio.on('subscribe_match')
    def handle_subscribe_match(data):
        """
        Handle match subscription request.

        Args:
            data: Request data with match_id
        """
        try:
            match_id = data.get('match_id', 'muf-eve-pl-2025-11-24')
            room = f"match_{match_id}"
            join_room(room)

            logger.info(f"Client subscribed to match: {match_id}")

            # Send initial match data
            match_info = match_service.get_match_info()
            match_stats = stats_service.get_overall_stats()
            timeline = event_service.get_timeline()

            emit('match_subscribed', {
                'match_id': match_id,
                'match_info': match_info,
                'stats': match_stats,
                'timeline': timeline[-10:] if len(timeline) > 10 else timeline
            })

        except Exception as e:
            logger.error(f"Error in subscribe_match: {e}")
            emit('error', {
                'error': 'Failed to subscribe to match',
                'code': 'SUBSCRIBE_ERROR'
            })

    @socketio.on('unsubscribe_match')
    def handle_unsubscribe_match(data):
        """
        Handle match unsubscription request.

        Args:
            data: Request data with match_id
        """
        try:
            match_id = data.get('match_id', 'muf-eve-pl-2025-11-24')
            room = f"match_{match_id}"
            leave_room(room)

            logger.info(f"Client unsubscribed from match: {match_id}")

            emit('match_unsubscribed', {
                'match_id': match_id
            })

        except Exception as e:
            logger.error(f"Error in unsubscribe_match: {e}")

    @socketio.on('request_update')
    def handle_request_update():
        """Handle manual update request from client."""
        try:
            match_info = match_service.get_match_info()
            match_stats = stats_service.get_overall_stats()

            emit('match_update', {
                'timestamp': eventlet.greentime.time(),
                'match_info': match_info,
                'stats': match_stats
            })

        except Exception as e:
            logger.error(f"Error in request_update: {e}")
            emit('error', {
                'error': 'Failed to get update',
                'code': 'UPDATE_ERROR'
            })


def start_live_updates(socketio, match_service, event_service, stats_service, config):
    """
    Start background thread for simulated live updates.

    Args:
        socketio: SocketIO instance
        match_service: MatchService instance
        event_service: EventService instance
        stats_service: StatsService instance
        config: Configuration class
    """
    import time

    logger.info("Starting live update simulation...")

    # Get all events sorted by minute
    all_events = event_service.get_timeline()

    current_minute = 0
    max_minute = 90

    while current_minute <= max_minute:
        try:
            # Get events for current minute
            minute_events = [e for e in all_events if e['minute'] == current_minute]

            if minute_events:
                # Broadcast events
                for event in minute_events:
                    socketio.emit('event_update', {
                        'minute': current_minute,
                        'event': event
                    }, room='match_muf-eve-pl-2025-11-24')

                    # Small delay between events
                    eventlet.sleep(0.5)

            # Broadcast minute update
            match_info = match_service.get_match_info()
            match_stats = stats_service.get_overall_stats()

            socketio.emit('match_update', {
                'minute': current_minute,
                'match_info': match_info,
                'stats': match_stats
            }, room='match_muf-eve-pl-2025-11-24')

            # Wait for next minute
            eventlet.sleep(config.WEBSOCKET_UPDATE_INTERVAL)
            current_minute += 1

        except Exception as e:
            logger.error(f"Error in live updates: {e}")
            eventlet.sleep(config.WEBSOCKET_UPDATE_INTERVAL)

    logger.info("Live update simulation completed")


# Create application instance
app, socketio = create_app()

if __name__ == '__main__':
    logger.info("Starting Flask application with SocketIO...")
    logger.info("Server running on http://localhost:5000")
    logger.info("WebSocket endpoint: ws://localhost:5000")

    # Start live updates in background (optional)
    if Config.WEBSOCKET_SIMULATE_LIVE:
        from data.loader import get_data_loader
        data_loader = get_data_loader()
        match_service = MatchService(data_loader)
        event_service = EventService(data_loader)
        stats_service = StatsService(data_loader)

        socketio.start_background_task(
            start_live_updates,
            socketio,
            match_service,
            event_service,
            stats_service,
            Config
        )

    socketio.run(
        app,
        host='0.0.0.0',
        port=5000,
        debug=Config.DEBUG,
        use_reloader=False  # Disable reloader with eventlet
    )
