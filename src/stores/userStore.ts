import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Language } from '@/types';

interface UserState {
  user: User | null;
  isLoggedIn: boolean;
}

interface UserActions {
  login: (username: string) => void;
  logout: () => void;
  updateLanguage: (lang: Language) => void;
  addExperience: (amount: number) => void;
  setLevel: (level: number) => void;
}

export const useUserStore = create<UserState & UserActions>()(
  persist(
    (set) => ({
      user: null,
      isLoggedIn: false,

      login: (username: string) => {
        const user: User = {
          id: Date.now().toString(),
          username,
          level: 1,
          experience: 0,
          preferredLanguage: 'en',
          createdAt: new Date().toISOString(),
        };
        set({ user, isLoggedIn: true });
      },

      logout: () => {
        set({ user: null, isLoggedIn: false });
      },

      updateLanguage: (lang: Language) => {
        set((state) => {
          if (!state.user) return state;
          return { user: { ...state.user, preferredLanguage: lang } };
        });
      },

      addExperience: (amount: number) => {
        set((state) => {
          if (!state.user) return state;
          const newExperience = state.user.experience + amount;
          const newLevel = Math.floor(Math.sqrt(newExperience / 100)) + 1;
          return {
            user: {
              ...state.user,
              experience: newExperience,
              level: newLevel,
            },
          };
        });
      },

      setLevel: (level: number) => {
        set((state) => {
          if (!state.user) return state;
          return { user: { ...state.user, level } };
        });
      },
    }),
    {
      name: 'typeverse-user',
    }
  )
);
