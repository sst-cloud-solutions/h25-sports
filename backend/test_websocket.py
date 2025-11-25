"""
WebSocket test client for Sports Analytics Platform.
Tests real-time match updates via Socket.IO.

Run the server first with: python run.py
Then run this script: python test_websocket.py
"""
import socketio
import time

# Create Socket.IO client
sio = socketio.Client()

# Event handlers
@sio.event
def connect():
    """Handle connection event."""
    print("[CONNECTED] Successfully connected to WebSocket server")


@sio.event
def connection_response(data):
    """Handle connection response."""
    print(f"[CONNECTION_RESPONSE] {data}")


@sio.event
def match_subscribed(data):
    """Handle match subscription confirmation."""
    print(f"\n[MATCH_SUBSCRIBED]")
    print(f"  Match ID: {data.get('match_id')}")
    print(f"  Match: {data.get('match_info', {}).get('home_team', {}).get('name')} vs {data.get('match_info', {}).get('away_team', {}).get('name')}")
    print(f"  Score: {data.get('match_info', {}).get('home_team', {}).get('score')}-{data.get('match_info', {}).get('away_team', {}).get('score')}")


@sio.event
def match_update(data):
    """Handle match update events."""
    print(f"\n[MATCH_UPDATE] Minute: {data.get('minute', 'N/A')}")
    match_info = data.get('match_info', {})
    if match_info:
        home = match_info.get('home_team', {})
        away = match_info.get('away_team', {})
        print(f"  {home.get('name')}: {home.get('score')}")
        print(f"  {away.get('name')}: {away.get('score')}")


@sio.event
def event_update(data):
    """Handle event update."""
    print(f"\n[EVENT_UPDATE] Minute: {data.get('minute')}")
    event = data.get('event', {})
    print(f"  Type: {event.get('type')}")
    print(f"  Description: {event.get('description')}")


@sio.event
def match_unsubscribed(data):
    """Handle unsubscribe confirmation."""
    print(f"[MATCH_UNSUBSCRIBED] {data}")


@sio.event
def disconnect():
    """Handle disconnection."""
    print("\n[DISCONNECTED] Disconnected from server")


@sio.event
def error(data):
    """Handle error events."""
    print(f"[ERROR] {data}")


def main():
    """Main test function."""
    print("=" * 60)
    print("WebSocket Test Client - Sports Analytics Platform")
    print("=" * 60)

    try:
        # Connect to server
        print("\nConnecting to WebSocket server at http://localhost:5000...")
        sio.connect('http://localhost:5000')

        # Wait for connection
        time.sleep(1)

        # Subscribe to match updates
        print("\nSubscribing to match updates...")
        sio.emit('subscribe_match', {
            'match_id': 'muf-eve-pl-2025-11-24'
        })

        # Wait for subscription confirmation
        time.sleep(2)

        # Request manual update
        print("\nRequesting manual update...")
        sio.emit('request_update')

        # Listen for updates for 15 seconds
        print("\nListening for live updates (15 seconds)...")
        print("Press Ctrl+C to stop\n")

        time.sleep(15)

        # Unsubscribe
        print("\nUnsubscribing from match...")
        sio.emit('unsubscribe_match', {
            'match_id': 'muf-eve-pl-2025-11-24'
        })

        time.sleep(1)

        # Disconnect
        print("\nDisconnecting...")
        sio.disconnect()

        print("\n" + "=" * 60)
        print("WebSocket test completed successfully!")
        print("=" * 60)

    except KeyboardInterrupt:
        print("\n\nTest interrupted by user")
        if sio.connected:
            sio.disconnect()

    except Exception as e:
        print(f"\n[ERROR] Test failed: {e}")
        if sio.connected:
            sio.disconnect()


if __name__ == '__main__':
    main()
