# Sports Analytics Platform - API Documentation

## Overview

Production-ready Flask backend API with WebSocket support for the Sports Analytics Platform. Processes 7,392 events from 8 JSON feed files for Manchester United vs Everton match.

**Base URL:** `http://localhost:5000`
**WebSocket URL:** `ws://localhost:5000`

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [REST API Endpoints](#rest-api-endpoints)
3. [WebSocket Events](#websocket-events)
4. [Data Models](#data-models)
5. [Error Handling](#error-handling)
6. [Examples](#examples)

---

## Quick Start

### Start the Server

```bash
cd D:\hackathon-project\h25-sports\backend
python run.py
```

Or use the batch file:
```bash
start_server.bat
```

### Test the API

```bash
# Health check
curl http://localhost:5000/health

# Get match info
curl http://localhost:5000/api/match/info

# Get players
curl http://localhost:5000/api/players/list
```

---

## REST API Endpoints

### 1. Match Endpoints

#### GET /api/match/info
Get comprehensive match information.

**Response:**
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

#### GET /api/match/stats
Get aggregate match statistics.

**Response:**
```json
{
  "possession": {"home": 58.3, "away": 41.7},
  "shots": {
    "home": 15,
    "away": 8
  },
  "shots_on_target": {
    "home": 7,
    "away": 4
  },
  "pass_accuracy": {
    "home": 87.5,
    "away": 82.1
  }
}
```

#### GET /api/match/minute
Get current match minute.

**Response:**
```json
{
  "minute": 90
}
```

---

### 2. Player Endpoints

#### GET /api/players/list
Get all players with statistics.

**Query Parameters:**
- `team` (string, optional) - Filter by team name
- `sort_by` (string, optional) - Sort by metric (default: name)
- `limit` (integer, optional) - Maximum players to return

**Examples:**
```bash
GET /api/players/list
GET /api/players/list?team=Manchester United
GET /api/players/list?sort_by=goals&limit=5
```

**Response:**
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
        "interceptions": 3,
        "distance_km": 12.5,
        "max_speed_kmh": 28.5,
        "sprints": 22
      }
    }
  ],
  "count": 22
}
```

#### GET /api/players/{player_id}
Get detailed information for a specific player.

**Example:**
```bash
GET /api/players/fernandes_b
GET /api/players/ronaldo_c
```

**Response:**
```json
{
  "player_id": "ronaldo_c",
  "name": "Cristiano Ronaldo",
  "team": "Manchester United",
  "position": "ST",
  "stats": { ... }
}
```

**Error Response (404):**
```json
{
  "error": "Player not found: invalid_id",
  "code": "PLAYER_NOT_FOUND"
}
```

#### GET /api/players/top/{metric}
Get top performing players by metric.

**Path Parameters:**
- `metric` - Performance metric (goals, assists, passes_completed, etc.)

**Query Parameters:**
- `limit` (integer, default: 5) - Number of players to return

**Examples:**
```bash
GET /api/players/top/goals
GET /api/players/top/assists?limit=3
GET /api/players/top/passes_completed?limit=10
```

**Response:**
```json
{
  "metric": "goals",
  "players": [
    {
      "player_id": "ronaldo_c",
      "name": "Cristiano Ronaldo",
      "stats": { "goals": 1, ... }
    },
    {
      "player_id": "fernandes_b",
      "name": "Bruno Fernandes",
      "stats": { "goals": 1, ... }
    }
  ]
}
```

#### GET /api/players/team/{team_name}
Get all players from a specific team.

**Examples:**
```bash
GET /api/players/team/Manchester United
GET /api/players/team/Everton
```

**Response:**
```json
{
  "team": "Manchester United",
  "players": [...],
  "count": 11
}
```

---

### 3. Event Endpoints

#### GET /api/events/timeline
Get chronological timeline of match events.

**Query Parameters:**
- `start` (integer, default: 0) - Start minute
- `end` (integer, default: 90) - End minute

**Examples:**
```bash
GET /api/events/timeline
GET /api/events/timeline?start=0&end=45
GET /api/events/timeline?start=45&end=90
```

**Response:**
```json
{
  "timeline": [
    {
      "minute": 23,
      "type": "goal",
      "team": "Manchester United",
      "player": "Bruno Fernandes",
      "assist": "Marcus Rashford",
      "description": "GOAL! Bruno Fernandes (Manchester United)"
    },
    {
      "minute": 34,
      "type": "card",
      "card_type": "yellow",
      "player": "Tom Davies",
      "team": "Everton",
      "reason": "foul",
      "description": "YELLOW CARD - Tom Davies (foul)"
    }
  ],
  "count": 10,
  "range": {
    "start": 0,
    "end": 90
  }
}
```

#### GET /api/events/goals
Get all goals from the match.

**Response:**
```json
{
  "goals": [
    {
      "minute": 23,
      "scorer": "Bruno Fernandes",
      "team": "Manchester United",
      "assist": "Marcus Rashford"
    },
    {
      "minute": 67,
      "scorer": "Cristiano Ronaldo",
      "team": "Manchester United",
      "assist": "Anthony Martial"
    },
    {
      "minute": 89,
      "scorer": "Dominic Calvert-Lewin",
      "team": "Everton",
      "assist": "Demarai Gray"
    }
  ],
  "count": 3
}
```

#### GET /api/events/cards
Get all cards (yellow and red) from the match.

**Response:**
```json
{
  "cards": [
    {
      "minute": 34,
      "player": "Tom Davies",
      "team": "Everton",
      "type": "yellow",
      "reason": "foul"
    },
    {
      "minute": 85,
      "player": "Alex Iwobi",
      "team": "Everton",
      "type": "red",
      "reason": "second yellow"
    }
  ],
  "count": 3
}
```

#### GET /api/events/substitutions
Get all substitutions from the match.

**Response:**
```json
{
  "substitutions": [
    {
      "minute": 65,
      "team": "Manchester United",
      "player_off": "Jadon Sancho",
      "player_on": "Anthony Martial"
    }
  ],
  "count": 3
}
```

#### GET /api/events/key-moments
Get key moments from the match.

**Query Parameters:**
- `limit` (integer, default: 10) - Maximum moments to return

**Response:**
```json
{
  "key_moments": [
    {
      "minute": 23,
      "type": "goal",
      "description": "GOAL! Bruno Fernandes (Manchester United)"
    }
  ],
  "count": 10
}
```

#### GET /api/events/minute/{minute}
Get all events from a specific minute.

**Example:**
```bash
GET /api/events/minute/23
GET /api/events/minute/67
```

**Response:**
```json
{
  "minute": 23,
  "events": [...],
  "count": 5
}
```

#### GET /api/events/commentary
Get match commentary.

**Query Parameters:**
- `limit` (integer, default: 20) - Maximum commentary items

**Response:**
```json
{
  "commentary": [
    {
      "minute": 89,
      "type": "goal_description",
      "text": "What a finish! Calvert-Lewin pulls one back!",
      "commentator": "Martin Tyler"
    }
  ],
  "count": 20
}
```

---

### 4. Statistics Endpoints

#### GET /api/stats/overall
Get comprehensive match statistics.

**Response:**
```json
{
  "possession": {
    "home": 58.3,
    "away": 41.7
  },
  "shots": {
    "total": {"home": 15, "away": 8},
    "on_target": {"home": 7, "away": 4},
    "off_target": {"home": 8, "away": 4},
    "goals": {"home": 2, "away": 1},
    "conversion_rate": {"home": 13.3, "away": 12.5}
  },
  "passes": {
    "total": {"home": 524, "away": 378},
    "completed": {"home": 458, "away": 310},
    "accuracy": {"home": 87.5, "away": 82.1}
  },
  "fouls": {"home": 12, "away": 15},
  "tackles": {"home": 18, "away": 22},
  "corners": {"home": 8, "away": 3},
  "offsides": {"home": 3, "away": 2},
  "yellow_cards": {"home": 1, "away": 2},
  "red_cards": {"home": 0, "away": 1}
}
```

#### GET /api/stats/comparison
Get side-by-side team comparison.

**Response:**
```json
{
  "home_team": {
    "name": "Manchester United",
    "score": 2,
    "stats": {
      "possession": 58.3,
      "shots": 15,
      "shots_on_target": 7,
      "passes": 524,
      "pass_accuracy": 87.5,
      "fouls": 12,
      "tackles": 18,
      "corners": 8,
      "yellow_cards": 1,
      "red_cards": 0
    }
  },
  "away_team": {
    "name": "Everton",
    "score": 1,
    "stats": { ... }
  }
}
```

---

## WebSocket Events

### Connection

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:5000');
```

### Client → Server Events

#### connect
Automatically triggered on connection.

#### subscribe_match
Subscribe to match updates.

**Emit:**
```javascript
socket.emit('subscribe_match', {
  match_id: 'muf-eve-pl-2025-11-24'
});
```

#### request_update
Request immediate match update.

**Emit:**
```javascript
socket.emit('request_update');
```

#### unsubscribe_match
Unsubscribe from match updates.

**Emit:**
```javascript
socket.emit('unsubscribe_match', {
  match_id: 'muf-eve-pl-2025-11-24'
});
```

### Server → Client Events

#### connection_response
Connection confirmation.

**Listen:**
```javascript
socket.on('connection_response', (data) => {
  console.log(data.message);
  // "Successfully connected to Sports Analytics Platform"
});
```

#### match_subscribed
Subscription confirmation with initial data.

**Listen:**
```javascript
socket.on('match_subscribed', (data) => {
  const { match_id, match_info, stats, timeline } = data;
  // Initial match data
});
```

#### match_update
Periodic match updates (every 4 seconds).

**Listen:**
```javascript
socket.on('match_update', (data) => {
  const { minute, match_info, stats } = data;
  // Update UI with new data
});
```

#### event_update
Real-time event notifications (goals, cards, etc.).

**Listen:**
```javascript
socket.on('event_update', (data) => {
  const { minute, event } = data;
  // Display new event
});
```

#### error
Error messages.

**Listen:**
```javascript
socket.on('error', (data) => {
  console.error(data.error, data.code);
});
```

---

## Data Models

### Player Stats Object

```typescript
interface PlayerStats {
  passes_completed: number;
  passes_attempted: number;
  pass_accuracy: number;  // percentage
  shots_attempted: number;
  shots_on_target: number;
  goals: number;
  assists: number;
  tackles: number;
  interceptions: number;
  distance_km: number;
  max_speed_kmh: number;
  sprints: number;
  duels_won: number;
  duels_total: number;
  fouls_committed: number;
  fouls_suffered: number;
}
```

### Event Types

- `goal` - Goal scored
- `card` - Yellow or red card
- `substitution` - Player substitution
- `commentary` - Commentary event

---

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

### HTTP Status Codes

- `200` - Success
- `404` - Resource not found
- `500` - Internal server error

### Error Codes

- `MATCH_INFO_ERROR` - Failed to retrieve match info
- `PLAYER_NOT_FOUND` - Player ID not found
- `TIMELINE_ERROR` - Failed to retrieve timeline
- `SUBSCRIBE_ERROR` - WebSocket subscription failed

---

## Examples

### Frontend Integration (React)

```javascript
import { useEffect, useState } from 'react';
import io from 'socket.io-client';

function MatchDashboard() {
  const [matchInfo, setMatchInfo] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Fetch initial data
    fetch('http://localhost:5000/api/match/info')
      .then(res => res.json())
      .then(data => setMatchInfo(data));

    // Connect to WebSocket
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('subscribe_match', {
        match_id: 'muf-eve-pl-2025-11-24'
      });
    });

    newSocket.on('match_update', (data) => {
      setMatchInfo(data.match_info);
    });

    return () => newSocket.close();
  }, []);

  return (
    <div>
      {matchInfo && (
        <h1>{matchInfo.home_team.name} vs {matchInfo.away_team.name}</h1>
      )}
    </div>
  );
}
```

### Fetch Player Statistics

```javascript
async function getTopScorers() {
  const response = await fetch('http://localhost:5000/api/players/top/goals?limit=5');
  const data = await response.json();
  return data.players;
}
```

### Real-time Event Notifications

```javascript
socket.on('event_update', (data) => {
  if (data.event.type === 'goal') {
    showNotification(`GOAL! ${data.event.player}`);
  }
});
```

---

## Performance

- Data loaded once on startup (one-time I/O)
- In-memory caching with indexed lookups
- Response time: <50ms for most endpoints
- Supports concurrent WebSocket connections
- Processes 7,392 events efficiently

---

## CORS Configuration

Default allowed origins:
- `http://localhost:5173` (Vite/React)
- `http://localhost:3000` (Create React App)
- `http://127.0.0.1:5173`
- `http://127.0.0.1:3000`

Customize in `config.py`:

```python
CORS_ORIGINS = [
    "http://localhost:5173",
    "http://your-frontend-url.com"
]
```

---

## Support

- Logs: `backend.log`
- Server health: `GET /health`
- API info: `GET /`

For issues, check the logs and verify:
1. Server is running on port 5000
2. Data files exist in `../soccer-data/`
3. CORS origins are configured correctly
4. Virtual environment is activated
