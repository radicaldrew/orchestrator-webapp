export interface User {
  id: string;
  name: string;
  email: string;
  isVirtual: boolean;
  status?: 'online' | 'away' | 'busy' | 'offline';
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  livekitToken?: {
    identity: string;
    room: string;
    rooms: string[];
    token: string;
  };
}