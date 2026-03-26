import { create } from 'zustand';

interface AuthState {
  token: string | null;
  username: string | null;
  login: (token: string, username: string) => void;
  logout: () => void;
}

const saved = localStorage.getItem('toya_auth');
const initial = saved ? JSON.parse(saved) : { token: null, username: null };

export const useAuthStore = create<AuthState>((set) => ({
  token: initial.token,
  username: initial.username,
  login: (token, username) => {
    localStorage.setItem('toya_auth', JSON.stringify({ token, username }));
    set({ token, username });
  },
  logout: () => {
    localStorage.removeItem('toya_auth');
    set({ token: null, username: null });
  }
}));
