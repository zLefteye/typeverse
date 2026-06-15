import { motion } from 'framer-motion';
import { DIFFICULTY_NAMES, type Difficulty } from '@/types';

interface DifficultySelectorProps {
  selected: Difficulty;
  onChange: (diff: Difficulty) => void;
}

const DIFFICULTIES: { key: Difficulty; color: string; activeBg: string; activeBorder: string; activeShadow: string }[] = [
  {
    key: 'easy',
    color: 'text-neon-green',
    activeBg: 'bg-neon-green/15',
    activeBorder: 'border-neon-green/50',
    activeShadow: 'shadow-[0_0_12px_rgba(0,230,118,0.3)]',
  },
  {
    key: 'medium',
    color: 'text-neon-gold',
    activeBg: 'bg-neon-gold/15',
    activeBorder: 'border-neon-gold/50',
    activeShadow: 'shadow-[0_0_12px_rgba(255,195,0,0.3)]',
  },
  {
    key: 'hard',
    color: 'text-neon-red',
    activeBg: 'bg-neon-red/15',
    activeBorder: 'border-neon-red/50',
    activeShadow: 'shadow-[0_0_12px_rgba(255,23,68,0.3)]',
  },
];

export default function DifficultySelector({ selected, onChange }: DifficultySelectorProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {DIFFICULTIES.map(({ key, color, activeBg, activeBorder, activeShadow }) => {
        const isActive = selected === key;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className="relative px-4 py-2 rounded-full text-sm font-medium transition-colors"
          >
            {isActive && (
              <motion.div
                layoutId="difficulty-pill"
                className={`absolute inset-0 rounded-full ${activeBg} border ${activeBorder} ${activeShadow}`}
                transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              />
            )}
            <span className={`relative z-10 ${isActive ? color : 'text-gray-400 hover:text-gray-200'}`}>
              {DIFFICULTY_NAMES[key]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
