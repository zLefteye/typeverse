import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameRecord, Achievement, GameType, Language } from '@/types';

interface StatsState {
  records: GameRecord[];
  achievements: Achievement[];
}

interface StatsActions {
  addRecord: (record: GameRecord) => void;
  getRecordsByGame: (gameType: GameType) => GameRecord[];
  getRecordsByLanguage: (lang: Language) => GameRecord[];
  getRecentRecords: (count: number) => GameRecord[];
  getBestWpm: () => number;
  getAverageAccuracy: () => number;
  checkAchievements: (userId: string) => Achievement[];
}

interface AchievementDefinition {
  type: string;
  name: string;
  description: string;
  icon: string;
  check: (records: GameRecord[], achievements: Achievement[]) => boolean;
}

const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    type: 'first_game',
    name: '初次尝试',
    description: '完成第一局游戏',
    icon: '🎮',
    check: (records) => records.length >= 1,
  },
  {
    type: 'speed_demon',
    name: '速度恶魔',
    description: 'WPM超过80',
    icon: '⚡',
    check: (records) => records.some((r) => r.wpm > 80),
  },
  {
    type: 'perfectionist',
    name: '完美主义',
    description: '准确率达到100%',
    icon: '💎',
    check: (records) => records.some((r) => r.accuracy === 100),
  },
  {
    type: 'combo_master',
    name: '连击大师',
    description: '最大连击超过20',
    icon: '🔥',
    check: (records) => records.some((r) => r.combo > 20),
  },
  {
    type: 'polyglot',
    name: '多语达人',
    description: '在3种以上语言中完成游戏',
    icon: '🌍',
    check: (records) => {
      const languages = new Set(records.map((r) => r.language));
      return languages.size >= 3;
    },
  },
  {
    type: 'marathon',
    name: '马拉松选手',
    description: '累计完成50局游戏',
    icon: '🏃',
    check: (records) => records.length >= 50,
  },
  {
    type: 'rain_master',
    name: '雨中行者',
    description: '文字雨得分超过1000',
    icon: '🌧️',
    check: (records) =>
      records.some((r) => r.gameType === 'word-rain' && r.score > 1000),
  },
  {
    type: 'sprint_king',
    name: '竞速之王',
    description: '打字竞速WPM超过100',
    icon: '👑',
    check: (records) =>
      records.some((r) => r.gameType === 'typing-sprint' && r.wpm > 100),
  },
];

export const useStatsStore = create<StatsState & StatsActions>()(
  persist(
    (set, get) => ({
      records: [],
      achievements: [],

      addRecord: (record: GameRecord) => {
        set((state) => ({ records: [...state.records, record] }));
      },

      getRecordsByGame: (gameType: GameType) => {
        return get().records.filter((r) => r.gameType === gameType);
      },

      getRecordsByLanguage: (lang: Language) => {
        return get().records.filter((r) => r.language === lang);
      },

      getRecentRecords: (count: number) => {
        return [...get().records]
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          )
          .slice(0, count);
      },

      getBestWpm: () => {
        const records = get().records;
        if (records.length === 0) return 0;
        return Math.max(...records.map((r) => r.wpm));
      },

      getAverageAccuracy: () => {
        const records = get().records;
        if (records.length === 0) return 0;
        const total = records.reduce((sum, r) => sum + r.accuracy, 0);
        return Math.round(total / records.length);
      },

      checkAchievements: (userId: string) => {
        const { records, achievements } = get();
        const newlyUnlocked: Achievement[] = [];

        for (const def of ACHIEVEMENT_DEFINITIONS) {
          const existing = achievements.find((a) => a.type === def.type);
          if (existing?.unlocked) continue;

          if (def.check(records, achievements)) {
            const achievement: Achievement = {
              id: `${def.type}_${userId}`,
              userId,
              type: def.type,
              name: def.name,
              description: def.description,
              icon: def.icon,
              unlocked: true,
              unlockedAt: new Date().toISOString(),
            };
            newlyUnlocked.push(achievement);
          }
        }

        if (newlyUnlocked.length > 0) {
          set((state) => {
            const updatedAchievements = [...state.achievements];
            for (const ach of newlyUnlocked) {
              const existingIdx = updatedAchievements.findIndex(
                (a) => a.type === ach.type
              );
              if (existingIdx >= 0) {
                updatedAchievements[existingIdx] = ach;
              } else {
                updatedAchievements.push(ach);
              }
            }
            return { achievements: updatedAchievements };
          });
        }

        return newlyUnlocked;
      },
    }),
    {
      name: 'typeverse-stats',
    }
  )
);
