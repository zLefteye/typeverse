import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gamepad2, Globe, BarChart3 } from 'lucide-react';
import Layout from '@/components/Layout';
import GlassCard from '@/components/GlassCard';
import NeonButton from '@/components/NeonButton';
import LanguageSelector from '@/components/LanguageSelector';
import DifficultySelector from '@/components/DifficultySelector';
import { useGameStore } from '@/stores';
import {
  type GameType,
  GAME_NAMES,
  GAME_DESCRIPTIONS,
  GAME_ICONS,
} from '@/types';

const GAME_TYPES: GameType[] = ['word-rain', 'typing-sprint', 'block-buster', 'story-mode'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

export default function Lobby() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { language, difficulty, setLanguage, setDifficulty, startGame } = useGameStore();

  const preselectedGame = searchParams.get('game') as GameType | null;
  const [selectedGame, setSelectedGame] = useState<GameType | null>(
    preselectedGame && GAME_TYPES.includes(preselectedGame) ? preselectedGame : null,
  );

  useEffect(() => {
    if (preselectedGame && GAME_TYPES.includes(preselectedGame)) {
      setSelectedGame(preselectedGame);
    }
  }, [preselectedGame]);

  const handleStartGame = (gameType: GameType) => {
    startGame(gameType);
    navigate(`/game/${gameType}`);
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="font-orbitron text-4xl md:text-5xl font-bold text-neon-cyan neon-text-cyan mb-2">
            游戏大厅
          </h1>
          <p className="text-gray-400">选择语言、难度和游戏模式，开始你的打字之旅</p>
        </motion.div>

        {/* Settings Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mb-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Language Selector */}
            <motion.div variants={itemVariants}>
              <GlassCard className="flex flex-col gap-4">
                <div className="flex items-center gap-2 text-gray-300">
                  <Globe size={20} className="text-neon-cyan" />
                  <span className="font-medium">选择语言</span>
                </div>
                <LanguageSelector selected={language} onChange={setLanguage} />
              </GlassCard>
            </motion.div>

            {/* Difficulty Selector */}
            <motion.div variants={itemVariants}>
              <GlassCard className="flex flex-col gap-4">
                <div className="flex items-center gap-2 text-gray-300">
                  <BarChart3 size={20} className="text-neon-gold" />
                  <span className="font-medium">选择难度</span>
                </div>
                <DifficultySelector selected={difficulty} onChange={setDifficulty} />
              </GlassCard>
            </motion.div>
          </div>
        </motion.section>

        {/* Game Selection */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-30px' }}
        >
          <motion.div
            variants={itemVariants}
            className="flex items-center gap-2 justify-center mb-8"
          >
            <Gamepad2 size={24} className="text-neon-pink" />
            <h2 className="font-orbitron text-2xl text-neon-pink neon-text-pink">选择游戏</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {GAME_TYPES.map((gameType) => {
              const isSelected = selectedGame === gameType;
              return (
                <motion.div key={gameType} variants={itemVariants}>
                  <GlassCard
                    hover3d
                    neonBorder={isSelected ? 'pink' : 'cyan'}
                    className={`cursor-pointer transition-all duration-300 ${
                      isSelected
                        ? 'ring-2 ring-neon-pink/60 shadow-[0_0_30px_rgba(247,37,133,0.3)]'
                        : 'hover:shadow-[0_0_15px_rgba(0,245,212,0.15)]'
                    }`}
                  >
                    <div
                      className="flex flex-col items-center text-center"
                      onClick={() => setSelectedGame(gameType)}
                    >
                      <div className="text-6xl mb-4 animate-float">{GAME_ICONS[gameType]}</div>
                      <h3 className="font-orbitron text-xl text-neon-cyan mb-2">
                        {GAME_NAMES[gameType]}
                      </h3>
                      <p className="text-sm text-gray-400 mb-6">
                        {GAME_DESCRIPTIONS[gameType]}
                      </p>
                      <NeonButton
                        variant={isSelected ? 'pink' : 'cyan'}
                        size="md"
                        onClick={() => handleStartGame(gameType)}
                      >
                        开始游戏
                      </NeonButton>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        </motion.section>
      </div>
    </Layout>
  );
}
