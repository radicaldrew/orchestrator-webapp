import { create } from 'zustand';
import { User } from '../types';
import { websocketService } from '../services/websocketService';
import { config } from '../config';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  initAuth: () => Promise<void>;
  validateToken: () => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateStatus: (status: User['status'], customMessage?: string | null) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  // Initialize authentication from localStorage and validate token
  initAuth: async () => {
    set({ isLoading: true });

    try {
      const token = localStorage.getItem('authToken');
      const userData = localStorage.getItem('userData');

      if (token && userData) {
        // Parse user data
        const user = JSON.parse(userData);

        // Validate token with server
        const isValid = await useAuthStore.getState().validateToken();

        if (isValid) {
          // Set auth state
          set({
            user,
            isAuthenticated: true,
            isLoading: false
          });

          // Initialize WebSocket - callbacks will be set up when chat initializes
          websocketService.init(user.id, {
            onConnect: () => {
              console.log('WebSocket connected - ready to receive notifications');
            },
            onDisconnect: () => {
              console.log('WebSocket disconnected - will try to reconnect');
            }
          });

          // Set status to online
          websocketService.sendStatusUpdate('online');
        } else {
          // Token is invalid, clear storage and redirect to login
          localStorage.removeItem('authToken');
          localStorage.removeItem('userData');
          localStorage.removeItem('pendingReadReceipts');
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false
          });
        }
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Error initializing auth:', error);
      // Clear potentially corrupted data
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      localStorage.removeItem('pendingReadReceipts');
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false
      });
    }
  },

  // Validate token with server
  validateToken: async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) return false;

      const response = await fetch(`${config.API_URL}/api/auth/validate`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  },

  signIn: async (email, password) => {
    set({ isLoading: true, error: null });

    try {
      const response = await fetch(`${config.API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password }),
        mode: 'cors',
        credentials: 'same-origin'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Store user data and token
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('userData', JSON.stringify(data.user));

      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false
      });

      // Initialize WebSocket with the user ID
      websocketService.init(data.user.id, {
        onConnect: () => {
          console.log('WebSocket connected - ready to receive notifications');
        },
        onDisconnect: () => {
          console.log('WebSocket disconnected - will try to reconnect');
        }
      });

      // Set status to online
      websocketService.sendStatusUpdate('online');

    } catch (error) {
      console.error('Login error:', error);
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to login'
      });
    }
  },

  signOut: async () => {
    try {
      // Update status to offline first
      websocketService.sendStatusUpdate('offline');

      // Disconnect WebSocket
      websocketService.disconnect();

      // Clear local storage
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      localStorage.removeItem('pendingReadReceipts');

      // Reset auth store
      set({
        user: null,
        isAuthenticated: false
      });

    } catch (error) {
      console.error('Error during signout:', error);
    }
  },

  updateStatus: async (status, customMessage = null) => {
    try {
      const userData = localStorage.getItem('userData');
      if (!userData) return;

      const user = JSON.parse(userData);

      // Send status update via WebSocket
      websocketService.sendStatusUpdate(status, customMessage);

      // Update local user data
      set(state => ({
        user: state.user ? { ...state.user, status } : null
      }));

      // Update server status
      const token = localStorage.getItem('authToken');

      const response = await fetch(`${config.API_URL}/api/users/${user.id}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status, customMessage })
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  }
}));