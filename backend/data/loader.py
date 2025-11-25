"""
Data loader module for loading and caching JSON feed files.
Implements efficient data loading with indexed lookups.
"""
import json
import logging
from pathlib import Path
from typing import Dict, List, Any, Optional
from collections import defaultdict

logger = logging.getLogger(__name__)


class DataLoader:
    """Loads and caches soccer match data from JSON feeds."""

    def __init__(self, data_files: Dict[str, Path]):
        """
        Initialize data loader with file paths.

        Args:
            data_files: Dictionary mapping data type to file path
        """
        self.data_files = data_files
        self._cache: Dict[str, Any] = {}
        self._indices: Dict[str, Dict[str, Any]] = {}

    def load_all(self) -> bool:
        """
        Load all data files into memory with error handling.

        Returns:
            bool: True if all files loaded successfully, False otherwise
        """
        logger.info("Loading all data files...")

        for data_type, file_path in self.data_files.items():
            try:
                if not file_path.exists():
                    logger.error(f"File not found: {file_path}")
                    return False

                with open(file_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    self._cache[data_type] = data
                    logger.info(f"Loaded {data_type}: {len(data) if isinstance(data, list) else 'metadata'} items")

            except json.JSONDecodeError as e:
                logger.error(f"JSON decode error in {file_path}: {e}")
                return False
            except Exception as e:
                logger.error(f"Error loading {file_path}: {e}")
                return False

        # Build indices after loading all data
        self._build_indices()
        logger.info("All data loaded and indexed successfully")
        return True

    def _build_indices(self) -> None:
        """Build indices for fast lookups."""
        logger.info("Building data indices...")

        # Index ball physics events by player
        self._indices['ball_physics_by_player'] = self._index_by_field(
            self._cache.get('ball_physics', []),
            ['passer_id', 'receiver_id', 'player_id']
        )

        # Index player stats by player_id
        self._indices['player_stats_by_player'] = self._index_by_field(
            self._cache.get('player_stats', []),
            ['player_id']
        )

        # Index positioning by player_id
        self._indices['positioning_by_player'] = self._index_by_field(
            self._cache.get('player_positioning', []),
            ['player_id']
        )

        # Index scoring events by player and team
        self._indices['scoring_by_player'] = self._index_by_field(
            self._cache.get('scoring', []),
            ['player_id']
        )

        # Index referee decisions
        self._indices['referee_by_player'] = self._index_by_field(
            self._cache.get('referee_decisions', []),
            ['foul_details.fouling_player_id', 'foul_details.fouled_player_id']
        )

        # Index events by minute for timeline
        self._indices['events_by_minute'] = self._index_by_minute()

        logger.info(f"Built {len(self._indices)} indices")

    def _index_by_field(self, events: List[Dict], field_paths: List[str]) -> Dict[str, List[Dict]]:
        """
        Index events by one or more field paths.

        Args:
            events: List of event dictionaries
            field_paths: List of field paths (supports nested keys with dot notation)

        Returns:
            Dictionary mapping field values to lists of events
        """
        index: Dict[str, List[Dict]] = defaultdict(list)

        for event in events:
            for field_path in field_paths:
                value = self._get_nested_value(event, field_path)
                if value:
                    index[value].append(event)

        return dict(index)

    def _get_nested_value(self, data: Dict, path: str) -> Optional[str]:
        """
        Get value from nested dictionary using dot notation.

        Args:
            data: Dictionary to search
            path: Dot-separated path (e.g., 'foul_details.fouling_player_id')

        Returns:
            Value if found, None otherwise
        """
        keys = path.split('.')
        value = data

        for key in keys:
            if isinstance(value, dict) and key in value:
                value = value[key]
            else:
                return None

        return value if isinstance(value, str) else None

    def _index_by_minute(self) -> Dict[int, List[Dict]]:
        """
        Index all events by match minute for timeline generation.

        Returns:
            Dictionary mapping minute to list of events
        """
        index: Dict[int, List[Dict]] = defaultdict(list)

        # Add events from all feeds
        feeds_to_index = [
            'ball_physics', 'player_stats', 'player_positioning',
            'commentary', 'scoring', 'referee_decisions', 'crowd_reactions'
        ]

        for feed_name in feeds_to_index:
            events = self._cache.get(feed_name, [])
            for event in events:
                minute = int(event.get('minute', 0))
                index[minute].append({
                    **event,
                    'feed_source': feed_name
                })

        return dict(sorted(index.items()))

    def get_match_metadata(self) -> Dict[str, Any]:
        """Get match metadata."""
        return self._cache.get('match_metadata', {})

    def get_ball_physics_events(self) -> List[Dict]:
        """Get all ball physics events."""
        return self._cache.get('ball_physics', [])

    def get_player_stats_events(self) -> List[Dict]:
        """Get all player stats events."""
        return self._cache.get('player_stats', [])

    def get_player_positioning_events(self) -> List[Dict]:
        """Get all player positioning events."""
        return self._cache.get('player_positioning', [])

    def get_commentary_events(self) -> List[Dict]:
        """Get all commentary events."""
        return self._cache.get('commentary', [])

    def get_scoring_events(self) -> List[Dict]:
        """Get all scoring events."""
        return self._cache.get('scoring', [])

    def get_referee_events(self) -> List[Dict]:
        """Get all referee decision events."""
        return self._cache.get('referee_decisions', [])

    def get_crowd_events(self) -> List[Dict]:
        """Get all crowd reaction events."""
        return self._cache.get('crowd_reactions', [])

    def get_events_by_player(self, player_id: str) -> Dict[str, List[Dict]]:
        """
        Get all events related to a specific player.

        Args:
            player_id: Player identifier

        Returns:
            Dictionary with events from different feeds
        """
        return {
            'ball_physics': self._indices['ball_physics_by_player'].get(player_id, []),
            'stats': self._indices['player_stats_by_player'].get(player_id, []),
            'positioning': self._indices['positioning_by_player'].get(player_id, []),
            'scoring': self._indices['scoring_by_player'].get(player_id, []),
            'referee': self._indices['referee_by_player'].get(player_id, []),
        }

    def get_events_by_minute_range(self, start_minute: int, end_minute: int) -> List[Dict]:
        """
        Get events within a minute range.

        Args:
            start_minute: Start minute (inclusive)
            end_minute: End minute (inclusive)

        Returns:
            List of events sorted by minute
        """
        events = []
        for minute in range(start_minute, end_minute + 1):
            events.extend(self._indices['events_by_minute'].get(minute, []))
        return events

    def get_all_events_sorted(self) -> List[Dict]:
        """Get all events sorted by minute."""
        all_events = []
        for events in self._indices['events_by_minute'].values():
            all_events.extend(events)
        return all_events


# Singleton instance
_loader_instance: Optional[DataLoader] = None


def get_data_loader(data_files: Optional[Dict[str, Path]] = None) -> DataLoader:
    """
    Get or create the singleton DataLoader instance.

    Args:
        data_files: Dictionary of data file paths (required on first call)

    Returns:
        DataLoader instance
    """
    global _loader_instance

    if _loader_instance is None:
        if data_files is None:
            raise ValueError("data_files required for first initialization")
        _loader_instance = DataLoader(data_files)

    return _loader_instance
