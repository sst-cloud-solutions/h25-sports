# Quick Start Guide - Sports Analytics Backend

## Option 1: Quick Start (Windows)

Simply double-click `start_server.bat`

This will:
1. Create a virtual environment (if needed)
2. Install dependencies
3. Start the server on http://localhost:5000

## Option 2: Manual Start

### Step 1: Create Virtual Environment

```bash
cd D:\hackathon-project\h25-sports\backend
python -m venv venv
```

### Step 2: Activate Virtual Environment

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Start Server

```bash
python run.py
```

The server will start on **http://localhost:5000**

## Verify Installation

### Test REST API

Open your browser and visit:
- http://localhost:5000/ - API info
- http://localhost:5000/api/match/info - Match data
- http://localhost:5000/api/players/list - Player list

### Test with curl

```bash
curl http://localhost:5000/api/match/info
curl http://localhost:5000/api/players/list
curl http://localhost:5000/api/events/timeline
curl http://localhost:5000/api/stats/overall
```

### Run Automated Tests

In a separate terminal (while server is running):

```bash
# Test REST endpoints
python test_api.py

# Test WebSocket
pip install python-socketio[client]
python test_websocket.py
```

## Available Endpoints

### Match Data
- `GET /api/match/info` - Full match information
- `GET /api/match/stats` - Match statistics

### Players
- `GET /api/players/list` - All players
- `GET /api/players/<id>` - Player details
- `GET /api/players/top/goals` - Top scorers

### Events
- `GET /api/events/timeline` - Match timeline
- `GET /api/events/goals` - All goals
- `GET /api/events/cards` - All cards

### Statistics
- `GET /api/stats/overall` - Overall stats
- `GET /api/stats/comparison` - Team comparison

## WebSocket Connection

### JavaScript/TypeScript (Frontend)

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:5000');

// Subscribe to match
socket.emit('subscribe_match', {
  match_id: 'muf-eve-pl-2025-11-24'
});

// Listen for updates
socket.on('match_update', (data) => {
  console.log('Match update:', data);
});

socket.on('event_update', (data) => {
  console.log('New event:', data);
});
```

## Troubleshooting

### Port 5000 Already in Use

Edit `run.py` and change the port:

```python
socketio.run(app, host='0.0.0.0', port=5001)  # Changed to 5001
```

### Cannot Connect to Server

1. Check if server is running: `http://localhost:5000/health`
2. Check firewall settings
3. Verify CORS origins in `config.py`

### Data Files Not Found

Ensure soccer-data directory exists at:
`D:\hackathon-project\h25-sports\soccer-data\`

### Import Errors

Make sure you're in the virtual environment:
```bash
venv\Scripts\activate  # Windows
```

## Development Mode

The server runs in debug mode by default. To disable:

```python
# In config.py
DEBUG = False
```

## Production Deployment

For production use:

1. Set `SECRET_KEY` environment variable
2. Disable debug mode
3. Use a production WSGI server (gunicorn, waitress)
4. Configure proper CORS origins
5. Use HTTPS for WebSocket connections

## Need Help?

Check the main README.md for detailed documentation.

Logs are available in `backend.log`
