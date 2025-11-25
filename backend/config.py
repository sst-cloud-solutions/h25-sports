"""
Configuration module for Flask application.
Handles environment variables and application settings.
"""
import os
from pathlib import Path
from typing import List

class Config:
    """Application configuration class."""

    # Flask Configuration
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
    DEBUG = os.getenv('FLASK_DEBUG', 'True').lower() == 'true'

    # CORS Configuration
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5175",
        "http://127.0.0.1:3000",
    ]

    # SocketIO Configuration
    SOCKETIO_ASYNC_MODE = 'eventlet'
    SOCKETIO_CORS_ALLOWED_ORIGINS = CORS_ORIGINS
    SOCKETIO_PING_TIMEOUT = 60
    SOCKETIO_PING_INTERVAL = 25

    # Data Paths
    BASE_DIR = Path(__file__).parent
    DATA_DIR = BASE_DIR.parent / 'soccer-data'

    # Data Files
    DATA_FILES = {
        'match_metadata': DATA_DIR / 'match-metadata.json',
        'ball_physics': DATA_DIR / 'ball-physics-feed.json',
        'player_stats': DATA_DIR / 'player-stats-feed.json',
        'player_positioning': DATA_DIR / 'player-positioning-feed.json',
        'commentary': DATA_DIR / 'commentary-feed.json',
        'scoring': DATA_DIR / 'scoring-feed.json',
        'referee_decisions': DATA_DIR / 'referee-decisions-feed.json',
        'crowd_reactions': DATA_DIR / 'crowd-reactions-feed.json',
    }

    # API Configuration
    API_PREFIX = '/api'
    API_VERSION = 'v1'

    # WebSocket Configuration
    WEBSOCKET_UPDATE_INTERVAL = 4  # seconds between updates
    WEBSOCKET_SIMULATE_LIVE = True  # simulate live match updates

    @classmethod
    def validate(cls) -> bool:
        """Validate that all required data files exist."""
        missing_files = []
        for name, path in cls.DATA_FILES.items():
            if not path.exists():
                missing_files.append(f"{name}: {path}")

        if missing_files:
            print(f"ERROR: Missing data files:\n" + "\n".join(missing_files))
            return False

        return True


# Development configuration
class DevelopmentConfig(Config):
    """Development environment configuration."""
    DEBUG = True


# Production configuration
class ProductionConfig(Config):
    """Production environment configuration."""
    DEBUG = False
    SECRET_KEY = os.getenv('SECRET_KEY')  # Must be set in production


# Configuration dictionary
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}
