# Sports Analytics Platform - Backend API

Production-ready Flask REST API with WebSocket support for real-time sports data streaming.

## Features

- RESTful API endpoints for match data, player statistics, events, and analytics
- Real-time WebSocket support for live match updates
- Efficient data loading with in-memory caching and indexing
- CORS enabled for frontend integration
- Comprehensive error handling and logging
- Clean architecture with service layer pattern

## Tech Stack

- **Framework**: Flask 3.0.0
- **WebSocket**: Flask-SocketIO 5.3.6 with eventlet
- **CORS**: Flask-CORS 4.0.0
- **Python**: 3.11+

## Project Structure

```
backend/
├── app.py                      # Flask app with SocketIO
├── run.py                      # Application entry point
├── config.py                   # Configuration
├── requirements.txt            # Dependencies
├── data/
│   └── loader.py              # JSON data loading & caching
├── services/
│   ├── match_service.py       # Match data aggregation
│   ├── player_service.py      # Player statistics
│   ├── event_service.py       # Event timeline
│   └── stats_service.py       # Match statistics
└── routes/
    ├── match_routes.py        # Match endpoints
    ├── player_routes.py       # Player endpoints
    ├── event_routes.py        # Event endpoints
    └── stats_routes.py        # Stats endpoints
```

## Installation

### 1. Create Virtual Environment

```bash
cd D:\hackathon-project\h25-sports\backend
python -m venv venv
```

### 2. Activate Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment (Optional)

Copy `.env.example` to `.env` and customize:

```bash
cp .env.example .env
```

## Running the Server

### Development Mode

```bash
python run.py
```

The server will start on `http://0.0.0.0:5000`

### Production Mode

```bash
export FLASK_DEBUG=False
python run.py
```

## API Endpoints

### Match Endpoints

- `GET /api/match/info` - Get match metadata, teams, score, status
- `GET /api/match/stats` - Get aggregate match statistics
- `GET /api/match/minute` - Get current match minute

### Player Endpoints

- `GET /api/players/list` - Get all players with statistics
  - Query params: `?team=Manchester United&sort_by=goals&limit=10`
- `GET /api/players/<player_id>` - Get individual player details
- `GET /api/players/top/<metric>` - Get top performers by metric
  - Example: `/api/players/top/goals?limit=5`
- `GET /api/players/team/<team_name>` - Get all players from a team

### Event Endpoints

- `GET /api/events/timeline` - Get chronological event timeline
  - Query params: `?start=0&end=45`
- `GET /api/events/goals` - Get all goals
- `GET /api/events/cards` - Get all cards (yellow/red)
- `GET /api/events/substitutions` - Get all substitutions
- `GET /api/events/key-moments` - Get key match moments
  - Query params: `?limit=10`
- `GET /api/events/minute/<minute>` - Get events from specific minute
- `GET /api/events/commentary` - Get match commentary
  - Query params: `?limit=20`

### Statistics Endpoints

- `GET /api/stats/overall` - Get comprehensive match statistics
- `GET /api/stats/comparison` - Get team-by-team comparison

## WebSocket Events

### Client → Server

**Connect to WebSocket:**
```javascript
const socket = io('http://localhost:5000');
```

**Subscribe to Match Updates:**
```javascript
socket.emit('subscribe_match', {
  match_id: 'muf-eve-pl-2025-11-24'
});
```

**Request Immediate Update:**
```javascript
socket.emit('request_update');
```

**Unsubscribe from Match:**
```javascript
socket.emit('unsubscribe_match', {
  match_id: 'muf-eve-pl-2025-11-24'
});
```

### Server → Client

**Connection Confirmed:**
```javascript
socket.on('connection_response', (data) => {
  console.log(data.message);
});
```

**Subscription Confirmed:**
```javascript
socket.on('match_subscribed', (data) => {
  // data contains: match_id, match_info, stats, timeline
});
```

**Match Update (Every 4 seconds):**
```javascript
socket.on('match_update', (data) => {
  // data contains: minute, match_info, stats
});
```

**Event Update (Real-time):**
```javascript
socket.on('event_update', (data) => {
  // data contains: minute, event (goal, card, etc.)
});
```

## Example API Responses

### GET /api/match/info

```json
{
  "match_id": "muf-eve-pl-2025-11-24",
  "series": "Premier League 2025/26",
  "venue": "Old Trafford",
  "home_team": {
    "name": "Manchester United",
    "score": 2,
    "formation": "4-2-3-1",
    "players": [...]
  },
  "away_team": {
    "name": "Everton",
    "score": 1,
    "formation": "4-3-3",
    "players": [...]
  },
  "status": "completed"
}
```

### GET /api/players/list

```json
{
  "players": [
    {
      "player_id": "fernandes_b",
      "name": "Bruno Fernandes",
      "team": "Manchester United",
      "position": "CM",
      "stats": {
        "passes_completed": 74,
        "passes_attempted": 85,
        "pass_accuracy": 87.1,
        "shots_attempted": 5,
        "shots_on_target": 3,
        "goals": 1,
        "assists": 1,
        "tackles": 8,
        "distance_km": 12.5
      }
    }
  ],
  "count": 22
}
```

### GET /api/stats/overall

```json
{
  "possession": {"home": 58.3, "away": 41.7},
  "shots": {
    "total": {"home": 15, "away": 8},
    "on_target": {"home": 7, "away": 4}
  },
  "passes": {
    "total": {"home": 524, "away": 378},
    "accuracy": {"home": 87.5, "away": 82.1}
  },
  "fouls": {"home": 12, "away": 15},
  "yellow_cards": {"home": 1, "away": 2},
  "red_cards": {"home": 0, "away": 1}
}
```

## Data Sources

The API loads data from 7 JSON feed files in `../soccer-data/`:

1. `match-metadata.json` - Match info, teams, players, result
2. `ball-physics-feed.json` - Passes, shots, tackles (1,401 events)
3. `player-stats-feed.json` - Player performance metrics (462 events)
4. `player-positioning-feed.json` - Movement data (285 events)
5. `commentary-feed.json` - Match commentary (474 events)
6. `scoring-feed.json` - Goals, shots (466 events)
7. `referee-decisions-feed.json` - Fouls, cards (391 events)
8. `crowd-reactions-feed.json` - Atmosphere (103 events)

Total: 7,392 events

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

Common HTTP status codes:
- `200` - Success
- `404` - Not Found
- `500` - Internal Server Error

## Logging

Logs are written to:
- Console (stdout)
- `backend.log` file

Log levels: INFO, WARNING, ERROR

## Testing the API

### Using curl

```bash
# Get match info
curl http://localhost:5000/api/match/info

# Get all players
curl http://localhost:5000/api/players/list

# Get top goal scorers
curl http://localhost:5000/api/players/top/goals?limit=5

# Get match timeline
curl http://localhost:5000/api/events/timeline
```

### Using Browser

Navigate to:
- http://localhost:5000/ - API info
- http://localhost:5000/health - Health check
- http://localhost:5000/api/match/info - Match data

## CORS Configuration

CORS is enabled for:
- `http://localhost:5173` (Vite/React default)
- `http://localhost:3000` (React default)
- `http://127.0.0.1:5173`
- `http://127.0.0.1:3000`

Customize in `config.py`.

## Performance

- Data loaded once on startup (one-time I/O cost)
- In-memory caching with indexed lookups
- Fast response times (<50ms for most endpoints)
- Supports concurrent connections via eventlet

## Architecture Highlights

- **Application Factory Pattern**: Clean app initialization
- **Service Layer**: Business logic separated from routes
- **Blueprint Organization**: Modular route management
- **Dependency Injection**: Services passed to route factories
- **Error Handling**: Centralized exception handling
- **Type Hints**: Full type annotation for IDE support
- **Logging**: Structured logging throughout

## License

Built for H25 Sports Hackathon 2025

## Support

For issues or questions, check the logs in `backend.log`
