"""
Application entry point for Sports Analytics Platform backend.
Run this file to start the Flask server with WebSocket support.
"""
import logging
import sys
from pathlib import Path

# Add current directory to path
sys.path.insert(0, str(Path(__file__).parent))

from app import app, socketio
from config import Config

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler('backend.log')
    ]
)

logger = logging.getLogger(__name__)


def main():
    """Main entry point."""
    logger.info("=" * 60)
    logger.info("Sports Analytics Platform - Backend API")
    logger.info("=" * 60)
    logger.info(f"Environment: {'Development' if Config.DEBUG else 'Production'}")
    logger.info(f"Server: http://0.0.0.0:5000")
    logger.info(f"WebSocket: ws://0.0.0.0:5000")
    logger.info(f"CORS Origins: {Config.CORS_ORIGINS}")
    logger.info("=" * 60)
    logger.info("Available API Endpoints:")
    logger.info("  - GET  /api/match/info          - Match information")
    logger.info("  - GET  /api/match/stats         - Match statistics")
    logger.info("  - GET  /api/players/list        - All players with stats")
    logger.info("  - GET  /api/players/<id>        - Player details")
    logger.info("  - GET  /api/events/timeline     - Match timeline")
    logger.info("  - GET  /api/events/goals        - All goals")
    logger.info("  - GET  /api/events/cards        - All cards")
    logger.info("  - GET  /api/stats/overall       - Overall statistics")
    logger.info("  - GET  /api/stats/comparison    - Team comparison")
    logger.info("=" * 60)
    logger.info("WebSocket Events:")
    logger.info("  Client -> Server:")
    logger.info("    - subscribe_match      - Subscribe to match updates")
    logger.info("    - unsubscribe_match    - Unsubscribe from match")
    logger.info("    - request_update       - Request immediate update")
    logger.info("  Server -> Client:")
    logger.info("    - connection_response  - Connection confirmation")
    logger.info("    - match_subscribed     - Subscription confirmation")
    logger.info("    - match_update         - Match data update")
    logger.info("    - event_update         - New event notification")
    logger.info("=" * 60)
    logger.info("Press Ctrl+C to stop the server")
    logger.info("=" * 60)

    try:
        # Run SocketIO app
        socketio.run(
            app,
            host='0.0.0.0',
            port=5000,
            debug=Config.DEBUG,
            use_reloader=False,  # Disable reloader with eventlet
            log_output=True
        )
    except KeyboardInterrupt:
        logger.info("\nShutting down gracefully...")
    except Exception as e:
        logger.error(f"Server error: {e}")
        sys.exit(1)


if __name__ == '__main__':
    main()
