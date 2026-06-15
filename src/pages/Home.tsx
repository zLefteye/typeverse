import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Trophy, Target } from 'lucide-react';
import Layout from '@/components/Layout';
import TypingEffect from '@/components/TypingEffect';
import GlassCard from '@/components/GlassCard';
import NeonButton from '@/components/NeonButton';
import { useStatsStore, useGameStore } from '@/stores';
import {
  type GameType,
  type Language,
  LANGUAGE_NAMES,
  LANGUAGE_FLAGS,
  GAME_NAMES,
  GAME_DESCRIPTIONS,
  GAME_ICONS,
} from '@/types';

const GAME_TYPES: GameType[] = ['word-rain', 'typing-sprint', 'block-buster', 'story-mode'];
const LANGUAGES: Language[] = ['zh', 'en', 'ja', 'ko'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calc = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const diff = tomorrow.getTime() - now.getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, []);

  return <span className="font-orbitron text-2xl text-neon-gold neon-text-gold">{timeLeft}</span>;
}

export default function Home() {
  const navigate = useNavigate();
  const { records } = useStatsStore();
  const { setLanguage, setDifficulty, startGame } = useGameStore();

  const totalGames = records.length;
  const bestWpm = records.length > 0 ? Math.max(...records.map((r) => r.wpm)) : 0;
  const avgAccuracy =
    records.length > 0
      ? Math.round(records.reduce((s, r) => s + r.accuracy, 0) / records.length)
      : 0;

  const handleGamePreviewClick = (gameType: GameType) => {
    navigate(`/lobby?game=${gameType}`);
  };

  const handleStartClick = () => {
    navigate('/lobby');
  };

  const handleDailyChallenge = () => {
    setLanguage('en');
    setDifficulty('hard');
    startGame('word-rain');
    navigate('/game/word-rain');
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center mb-20"
        >
          <motion.div variants={itemVariants} className="mb-4">
            <h1 className="font-orbitron text-6xl md:text-8xl font-bold text-neon-cyan neon-text-cyan">
              <TypingEffect text="TypeVerse" speed={120} />
            </h1>
          </motion.div>

          <motion.p
            variants={itemVariants}
            className="text-2xl md:text-3xl font-bold text-gradient-neon mb-8"
          >
            多语种打字练习平台
          </motion.p>

          <motion.div variants={itemVariants}>
            <NeonButton variant="cyan" size="lg" onClick={handleStartClick}>
              立即开始
            </NeonButton>
          </motion.div>
        </motion.section>

        {/* Language Showcase */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="mb-20"
        >
          <motion.h2
            variants={itemVariants}
            className="font-orbitron text-2xl text-neon-purple neon-text-purple text-center mb-8"
          >
            支持多语种
          </motion.h2>

          <div className="flex justify-center gap-4 flex-wrap">
            {LANGUAGES.map((lang) => (
              <motion.div key={lang} variants={itemVariants}>
                <GlassCard className="text-center px-6 py-4 min-w-[120px]">
                  <div className="text-3xl mb-2">{LANGUAGE_FLAGS[lang]}</div>
                  <div className="text-sm text-gray-300 font-medium">{LANGUAGE_NAMES[lang]}</div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Game Preview Section */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="mb-20"
        >
          <motion.h2
            variants={itemVariants}
            className="font-orbitron text-2xl text-neon-pink neon-text-pink text-center mb-8"
          >
            游戏模式
          </motion.h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {GAME_TYPES.map((gameType) => (
              <motion.div key={gameType} variants={itemVariants}>
                <GlassCard
                  hover3d
                  neonBorder="cyan"
                  className="cursor-pointer group h-full flex flex-col items-center text-center"
                >
                  <div
                    className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300"
                    onClick={() => handleGamePreviewClick(gameType)}
                  >
                    {GAME_ICONS[gameType]}
                  </div>
                  <h3 className="font-orbitron text-lg text-neon-cyan mb-2">
                    {GAME_NAMES[gameType]}
                  </h3>
                  <p className="text-sm text-gray-400 mb-4 flex-1">
                    {GAME_DESCRIPTIONS[gameType]}
                  </p>
                  <NeonButton
                    variant="cyan"
                    size="sm"
                    onClick={() => handleGamePreviewClick(gameType)}
                  >
                    进入
                  </NeonButton>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Daily Challenge */}
        <motion.section
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="mb-20"
        >
          <motion.div variants={itemVariants}>
            <GlassCard neonBorder="purple" className="text-center max-w-lg mx-auto">
              <h2 className="font-orbitron text-2xl text-neon-gold neon-text-gold mb-4">
                🏅 每日挑战
              </h2>
              <p className="text-gray-400 mb-4">每天一个全新挑战，测试你的打字极限！</p>
              <div className="mb-6">
                <p className="text-xs text-gray-500 mb-1">距离下次刷新</p>
                <CountdownTimer />
              </div>
              <NeonButton variant="gold" size="md" onClick={handleDailyChallenge}>
                接受挑战
              </NeonButton>
            </GlassCard>
          </motion.div>
        </motion.section>

        {/* Stats Summary */}
        {records.length > 0 && (
          <motion.section
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="mb-12"
          >
            <motion.h2
              variants={itemVariants}
              className="font-orbitron text-2xl text-neon-cyan neon-text-cyan text-center mb-8"
            >
              你的战绩
            </motion.h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto">
              <motion.div variants={itemVariants}>
                <GlassCard className="text-center">
                  <Zap className="mx-auto mb-2 text-neon-cyan" size={28} />
                  <div className="font-orbitron text-3xl text-neon-cyan mb-1">{totalGames}</div>
                  <div className="text-sm text-gray-400">总对局</div>
                </GlassCard>
              </motion.div>

              <motion.div variants={itemVariants}>
                <GlassCard className="text-center">
                  <Trophy className="mx-auto mb-2 text-neon-gold" size={28} />
                  <div className="font-orbitron text-3xl text-neon-gold mb-1">{bestWpm}</div>
                  <div className="text-sm text-gray-400">最佳 WPM</div>
                </GlassCard>
              </motion.div>

              <motion.div variants={itemVariants}>
                <GlassCard className="text-center">
                  <Target className="mx-auto mb-2 text-neon-green" size={28} />
                  <div className="font-orbitron text-3xl text-neon-green mb-1">{avgAccuracy}%</div>
                  <div className="text-sm text-gray-400">平均准确率</div>
                </GlassCard>
              </motion.div>
            </div>
          </motion.section>
        )}
      </div>
    </Layout>
  );
}
