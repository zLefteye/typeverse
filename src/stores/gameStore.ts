import { create } from 'zustand';
import type { GameType, Language, Difficulty } from '@/types';

interface GameState {
  currentGame: GameType | null;
  language: Language;
  difficulty: Difficulty;
  isPlaying: boolean;
  score: number;
  combo: number;
  maxCombo: number;
  startTime: number | null;
  errorCount: number;
  correctCount: number;
}

interface GameActions {
  startGame: (type: GameType) => void;
  endGame: () => void;
  setLanguage: (lang: Language) => void;
  setDifficulty: (diff: Difficulty) => void;
  incrementScore: (points: number) => void;
  incrementCombo: () => void;
  resetCombo: () => void;
  addError: () => void;
  addCorrect: () => void;
  reset: () => void;
}

const initialState: GameState = {
  currentGame: null,
  language: 'en',
  difficulty: 'easy',
  isPlaying: false,
  score: 0,
  combo: 0,
  maxCombo: 0,
  startTime: null,
  errorCount: 0,
  correctCount: 0,
};

export const useGameStore = create<GameState & GameActions>()((set) => ({
  ...initialState,

  startGame: (type: GameType) => {
    set({
      currentGame: type,
      isPlaying: true,
      score: 0,
      combo: 0,
      maxCombo: 0,
      startTime: Date.now(),
      errorCount: 0,
      correctCount: 0,
    });
  },

  endGame: () => {
    set({ isPlaying: false });
  },

  setLanguage: (lang: Language) => {
    set({ language: lang });
  },

  setDifficulty: (diff: Difficulty) => {
    set({ difficulty: diff });
  },

  incrementScore: (points: number) => {
    set((state) => ({ score: state.score + points }));
  },

  incrementCombo: () => {
    set((state) => {
      const newCombo = state.combo + 1;
      return {
        combo: newCombo,
        maxCombo: Math.max(state.maxCombo, newCombo),
      };
    });
  },

  resetCombo: () => {
    set({ combo: 0 });
  },

  addError: () => {
    set((state) => ({ errorCount: state.errorCount + 1 }));
  },

  addCorrect: () => {
    set((state) => ({ correctCount: state.correctCount + 1 }));
  },

  reset: () => {
    set(initialState);
  },
}));
