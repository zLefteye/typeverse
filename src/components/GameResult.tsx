import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Target, Clock, Flame, AlertCircle } from 'lucide-react';
import GlassCard from './GlassCard';
import NeonButton from './NeonButton';

interface GameResultProps {
  score: number;
  wpm: number;
  accuracy: number;
  duration: number;
  combo: number;
  errors: number;
  onPlayAgain: () => void;
  onBack: () => void;
}

function AnimatedCounter({ target, duration = 1500 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);

  return <span>{count.toLocaleString()}</span>;
}

const stats = [
  { key: 'wpm', label: 'WPM', icon: Zap, color: 'text-neon-cyan' },
  { key: 'accuracy', label: '准确率', icon: Target, color: 'text-neon-green' },
  { key: 'duration', label: '用时', icon: Clock, color: 'text-neon-purple' },
  { key: 'combo', label: '连击', icon: Flame, color: 'text-neon-gold' },
  { key: 'errors', label: '错误数', icon: AlertCircle, color: 'text-neon-pink' },
] as const;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function GameResult({
  score,
  wpm,
  accuracy,
  duration,
  combo,
  errors,
  onPlayAgain,
  onBack,
}: GameResultProps) {
  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const statValues: Record<string, string> = {
    wpm: String(wpm),
    accuracy: `${accuracy}%`,
    duration: formatDuration(duration),
    combo: String(combo),
    errors: String(errors),
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-cyber-bg/80 backdrop-blur-sm">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="glass-panel p-8 max-w-lg w-full mx-4 text-center"
      >
        {/* Score */}
        <motion.div variants={itemVariants} className="mb-8">
          <p className="text-gray-400 text-sm font-orbitron uppercase tracking-widest mb-2">最终得分</p>
          <p className="text-5xl font-orbitron font-bold text-neon-cyan neon-text-cyan">
            <AnimatedCounter target={score} />
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <GlassCard key={stat.key} className="p-4 text-center" neonBorder="cyan">
                <Icon className={`mx-auto mb-2 ${stat.color}`} size={22} />
                <p className="text-xs text-gray-400 mb-1">{stat.label}</p>
                <p className={`text-lg font-orbitron font-bold ${stat.color}`}>
                  {statValues[stat.key]}
                </p>
              </GlassCard>
            );
          })}
        </motion.div>

        {/* Actions */}
        <motion.div variants={itemVariants} className="flex gap-4 justify-center">
          <NeonButton variant="cyan" onClick={onPlayAgain}>
            再来一局
          </NeonButton>
          <NeonButton variant="pink" onClick={onBack}>
            返回大厅
          </NeonButton>
        </motion.div>
      </motion.div>
    </div>
  );
}
