import { config } from '../config';
import { CallType } from '../store/callStore';

interface WebSocketMessage {
  type: string;
  timestamp?: string;
  [key: string]: unknown;
}

interface UnreadMessage extends WebSocketMessage {
  type: 'unread';
  conversationId: string;
  messageId: string;
}

interface StatusMessage extends WebSocketMessage {
  type: 'status';
  userId: string;
  status: string;
  customMessage?: string;
}

interface ChatMessage extends WebSocketMessage {
  type: 'chat';
  conversationId: string;
  content: string;
  senderId: string;
  sender?: string;
  timestamp: string;
  isAgent?: boolean;
}

interface TypingMessage extends WebSocketMessage {
  type: 'typing';
  conversationId: string;
  userId: string;
  userName?: string;
  isTyping: boolean;
  isAgent?: boolean;
  customMessage?: string;
}

interface ReadReceiptMessage extends WebSocketMessage {
  type: 'read';
  conversationId: string;
  messageId: string;
  userId: string;
}

interface CallMessage extends WebSocketMessage {
  type: 'call';
  action: 'offer' | 'answer' | 'reject' | 'end' | 'busy' | 'timeout';
  conversationId: string;
  callType?: CallType;
  senderId?: string;
  senderName?: string;
  senderAvatar?: string;
  roomName?: string;
  token?: string;
}

type WebSocketCallbacks = {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onUnreadMessage?: (data: UnreadMessage) => void;
  onUserStatusChange?: (data: StatusMessage) => void;
  onChatMessage?: (data: ChatMessage) => void;
  onTypingIndicator?: (data: TypingMessage) => void;
  onReadReceipt?: (data: ReadReceiptMessage) => void;
  onCallMessage?: (data: CallMessage) => void;
};

class WebSocketService {
  private socket: WebSocket | null = null;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;
  private reconnectInterval = 2000;
  private heartbeatInterval: number | null = null;
  private callbacks: WebSocketCallbacks = {};
  private userId: string | null = null;
  private isInitialized = false;
  private callSignalHandlers: ((data: any) => void)[] = [];

  constructor() {
    this.heartbeatInterval = null;
  }

  public init(userId: string, callbacks: WebSocketCallbacks = {}) {
    // Prevent multiple initializations for the same user
    if (this.isInitialized && this.userId === userId && this.socket?.readyState === WebSocket.OPEN) {
      console.log(`WebSocket already connected for user ${userId}, updating callbacks`);
      this.callbacks = { ...this.callbacks, ...callbacks };
      return;
    }

    console.log(`Initializing WebSocket connection for user ${userId}`);
    this.userId = userId;
    this.callbacks = { ...this.callbacks, ...callbacks };

    if (this.socket) {
      this.disconnect();
    }

    this.connect();
    this.isInitialized = true;
  }

  private connect() {
    if (!this.userId) {
      console.error('Cannot connect: No user ID');
      return;
    }

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.error('Cannot connect: No auth token');
        return;
      }

      // Check if config.WS_URL is defined
      if (!config.WS_URL) {
        console.error('WebSocket URL is not defined in config');
        return;
      }

      const wsUrl = `${config.WS_URL}?userId=${this.userId}&token=${encodeURIComponent(token)}`;
      console.log(`Connecting to WebSocket at: ${config.WS_URL}`);

      // Create new WebSocket instance
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.reconnectInterval = 2000;
        this.startHeartbeat();

        // Delay callback slightly to ensure connection is stable
        setTimeout(() => {
          this.callbacks.onConnect?.();
        }, 100);
      };

      this.socket.onclose = (event) => {
        console.log(`WebSocket disconnected: ${event.code} - ${event.reason}`);
        this.cleanupConnection();
        this.callbacks.onDisconnect?.();

        if (event.code !== 1000 && event.code !== 1001) {
          this.attemptReconnect();
        } else {
          // Normal closure, reset initialization status
          this.isInitialized = false;
        }
      };

      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        // Don't attempt to reconnect here - let onclose handle it
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
    } catch (error) {
      console.error('Error establishing WebSocket connection:', error);
      this.attemptReconnect();
    }
  }

  private handleMessage(data: WebSocketMessage) {
    switch (data.type) {
      case 'call_signal':
        this.handleCallSignal(data);
        break;

      case 'unread':
        this.callbacks.onUnreadMessage?.(data as UnreadMessage);
        break;

      case 'status':
      case 'presence':
        this.callbacks.onUserStatusChange?.(data as StatusMessage);
        break;

      case 'chat':
      case 'message':
        this.callbacks.onChatMessage?.(data as ChatMessage);
        break;

      case 'typing':
        this.callbacks.onTypingIndicator?.(data as TypingMessage);
        break;

      case 'read':
      case 'read_receipt':
        this.callbacks.onReadReceipt?.(data as ReadReceiptMessage);
        break;

      case 'call':
        this.callbacks.onCallMessage?.(data as CallMessage);
        break;

      default:
        console.log(`Unknown message type: ${data.type}`);
    }
  }

  private handleCallSignal(data: any) {
    console.log('Call signal received:', data);

    // Enhanced validation to handle both field naming conventions
    const signalType = data.signal_type || data.type || data.action;
    const conversationId = data.conversationId || data.conversation_id;
    const callType = data.call_type || data.callType || 'audio';

    if (!signalType || !conversationId) {
      console.error('Invalid call signal data - missing required fields:', data);
      return;
    }

    // Get current user to check for self-signals
    const currentUser = JSON.parse(localStorage.getItem('userData') || '{}');

    // Normalize caller information
    let caller = null;
    if (data.caller) {
      caller = {
        id: data.caller.id || data.caller.userId,
        name: data.caller.name || data.caller.userName || 'Unknown',
        avatar: data.caller.avatar,
        email: data.caller.email
      };
    } else if (data.senderId && data.senderName) {
      // Fallback for different message formats
      caller = {
        id: data.senderId,
        name: data.senderName,
        avatar: data.senderAvatar,
        email: data.senderEmail
      };
    }

    // Log potential self-signals for debugging
    if (caller && caller.id === currentUser.id) {
      console.log('⚠️ Received call signal from self - this might indicate server reflection:', {
        signalType,
        conversationId,
        callerId: caller.id,
        currentUserId: currentUser.id
      });
    }

    const callSignalData = {
      type: signalType,
      conversationId: conversationId,
      callType: callType,
      caller: caller,
      timestamp: data.timestamp || new Date().toISOString(),
      roomName: data.roomName,
      token: data.token
    };

    console.log('Processed call signal data:', callSignalData);

    // Dispatch to all registered handlers
    this.callSignalHandlers.forEach(handler => {
      try {
        handler(callSignalData);
      } catch (error) {
        console.error('Error in call signal handler:', error);
      }
    });
  }

  private startHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    // Send heartbeat every 25 seconds to prevent 30-second server timeout
    this.heartbeatInterval = window.setInterval(() => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        this.sendMessage({ type: 'heartbeat' });
      }
    }, 25000);
  }

  private cleanupConnection() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Maximum reconnect attempts reached');
      this.isInitialized = false;
      return;
    }

    this.reconnectAttempts++;

    // Exponential backoff with jitter
    const jitter = Math.random() * 1000;
    const delay = this.reconnectInterval + jitter;
    this.reconnectInterval = Math.min(this.reconnectInterval * 2, 30000); // Cap at 30 seconds

    console.log(`Attempting to reconnect in ${Math.round(delay / 1000)} seconds (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      this.connect();
    }, delay);
  }

  public sendMessage(message: WebSocketMessage): boolean {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      console.log('WebSocket not connected, message will be lost');
      return false;
    }

    try {
      this.socket.send(JSON.stringify(message));
      return true;
    } catch (error) {
      console.error('Error sending WebSocket message:', error);
      return false;
    }
  }

  public sendChatMessage(conversationId: string, content: string, messageType: string = 'text'): boolean {
    return this.sendMessage({
      type: 'chat',
      conversationId: conversationId,
      content,
      messageType: messageType,
      timestamp: new Date().toISOString()
    });
  }

  public sendTypingIndicator(conversationId: string, isTyping: boolean): boolean {
    return this.sendMessage({
      type: 'typing',
      conversationId: conversationId,
      isTyping: isTyping,
      timestamp: new Date().toISOString()
    });
  }

  public sendReadReceipt(conversationId: string, messageId: string): boolean {
    return this.sendMessage({
      type: 'read',
      conversationId: conversationId,
      messageId: messageId,
      timestamp: new Date().toISOString()
    });
  }

  public sendStatusUpdate(status: string, customMessage: string | null = null): boolean {
    // Only send if connected, don't queue to prevent loops
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      console.log('Skipping status update - WebSocket not connected');
      return false;
    }

    return this.sendMessage({
      type: 'status',
      status,
      customMessage,
      timestamp: new Date().toISOString()
    });
  }

  public updatePresence(status: 'online' | 'away' | 'busy' | 'offline'): boolean {
    return this.sendStatusUpdate(status);
  }

  // Call signaling methods
  public sendCallSignal(signalType: string, conversationId: string, callType: 'audio' | 'video', additionalData?: any): boolean {
    return this.sendMessage({
      type: 'call_signal',
      signal_type: signalType,
      conversationId: conversationId, // Use camelCase to match backend expectations
      call_type: callType,
      timestamp: new Date().toISOString(),
      ...additionalData
    });
  }

  public onCallSignal(handler: (data: any) => void) {
    this.callSignalHandlers.push(handler);

    return () => {
      const index = this.callSignalHandlers.indexOf(handler);
      if (index > -1) {
        this.callSignalHandlers.splice(index, 1);
      }
    };
  }

  public isConnected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  public getConnectionState(): 'connecting' | 'connected' | 'disconnected' {
    if (!this.socket) return 'disconnected';

    switch (this.socket.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'connected';
      default:
        return 'disconnected';
    }
  }

  public disconnect() {
    this.cleanupConnection();

    if (this.socket) {
      try {
        this.socket.close();
      } catch {
        // Ignore errors on close
      }
      this.socket = null;
    }

    this.isInitialized = false;
  }

  public getDebugInfo() {
    return {
      isConnected: this.isConnected(),
      connectionState: this.getConnectionState(),
      userId: this.userId,
      isInitialized: this.isInitialized,
      callSignalHandlers: this.callSignalHandlers.length,
      socketUrl: this.socket?.url
    };
  }
}

export const websocketService = new WebSocketService();