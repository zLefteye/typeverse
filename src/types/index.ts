export type Language = 'zh' | 'en' | 'ja' | 'ko';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameType = 'word-rain' | 'typing-sprint' | 'block-buster' | 'story-mode';

export const LANGUAGE_NAMES: Record<Language, string> = {
  zh: '中文',
  en: 'English',
  ja: '日本語',
  ko: '한국어',
};

export const DIFFICULTY_NAMES: Record<Difficulty, string> = {
  easy: '初级',
  medium: '中级',
  hard: '高级',
};

export const GAME_NAMES: Record<GameType, string> = {
  'word-rain': '文字雨',
  'typing-sprint': '打字竞速',
  'block-buster': '方块爆破',
  'story-mode': '故事模式',
};

export const GAME_DESCRIPTIONS: Record<GameType, string> = {
  'word-rain': '文字从天而降，快速输入消灭它们！',
  'typing-sprint': '限时打字竞速，挑战你的极限速度！',
  'block-buster': '输入正确单词消除方块，防止堆积！',
  'story-mode': '沉浸式故事打字，边读边打提升语感！',
};

export const GAME_ICONS: Record<GameType, string> = {
  'word-rain': '🌧️',
  'typing-sprint': '⚡',
  'block-buster': '🧱',
  'story-mode': '📖',
};

export const LANGUAGE_FLAGS: Record<Language, string> = {
  zh: '🇨🇳',
  en: '🇬🇧',
  ja: '🇯🇵',
  ko: '🇰🇷',
};

export interface CorpusEntry {
  id: string;
  language: Language;
  category: string;
  text: string;
  difficulty: Difficulty;
}

export interface User {
  id: string;
  username: string;
  level: number;
  experience: number;
  preferredLanguage: Language;
  createdAt: string;
}

export interface GameRecord {
  id: string;
  userId: string;
  gameType: GameType;
  language: Language;
  difficulty: Difficulty;
  score: number;
  wpm: number;
  accuracy: number;
  duration: number;
  errorCount: number;
  combo: number;
  createdAt: string;
}

export interface Achievement {
  id: string;
  userId: string;
  type: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt: string | null;
}

export type BlockColor = 'cyan' | 'pink' | 'purple' | 'gold' | 'green';

export interface BlockItem {
  id: string;
  text: string;
  color: BlockColor;
  row: number;
  col: number;
}

export interface StorySegment {
  id: string;
  narrative: string;
  speaker?: string;
  speakerEmoji?: string;
  targetText: string;
  successNext: string | null;
  failNext: string | null;
}
