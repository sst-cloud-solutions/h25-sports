import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_WS_URL || 'http://localhost:5000';

class WebSocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.matchId = 'muf-eve-pl-2025-11-24';
  }

  /**
   * Connect to WebSocket server
   */
  connect() {
    if (this.socket && this.connected) {
      console.log('[WebSocket] Already connected');
      return;
    }

    console.log('[WebSocket] Connecting to', SOCKET_URL);

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      this.connected = true;
      console.log('[WebSocket] Connected successfully');
      this.subscribeToMatch();
    });

    this.socket.on('disconnect', (reason) => {
      this.connected = false;
      console.log('[WebSocket] Disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('[WebSocket] Connection error:', error);
    });

    this.socket.on('connection_response', (data) => {
      console.log('[WebSocket] Connection response:', data);
    });

    return this.socket;
  }

  /**
   * Subscribe to match updates
   */
  subscribeToMatch() {
    if (!this.socket || !this.connected) {
      console.warn('[WebSocket] Not connected, cannot subscribe');
      return;
    }

    console.log('[WebSocket] Subscribing to match:', this.matchId);
    this.socket.emit('subscribe_match', { match_id: this.matchId });
  }

  /**
   * Listen for match updates
   */
  onMatchUpdate(callback) {
    if (!this.socket) {
      console.warn('[WebSocket] Socket not initialized');
      return;
    }

    this.socket.on('match_update', (data) => {
      console.log('[WebSocket] Match update received:', data);
      callback(data);
    });
  }

  /**
   * Listen for event updates
   */
  onEventUpdate(callback) {
    if (!this.socket) {
      console.warn('[WebSocket] Socket not initialized');
      return;
    }

    this.socket.on('event_update', (data) => {
      console.log('[WebSocket] Event update received:', data);
      callback(data);
    });
  }

  /**
   * Request immediate update
   */
  requestUpdate() {
    if (!this.socket || !this.connected) {
      console.warn('[WebSocket] Not connected, cannot request update');
      return;
    }

    this.socket.emit('request_update', { match_id: this.matchId });
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect() {
    if (!this.socket) {
      return;
    }

    console.log('[WebSocket] Disconnecting...');
    this.socket.emit('unsubscribe_match', { match_id: this.matchId });
    this.socket.disconnect();
    this.socket = null;
    this.connected = false;
  }

  /**
   * Check connection status
   */
  isConnected() {
    return this.connected;
  }
}

// Export singleton instance
export const websocketService = new WebSocketService();
