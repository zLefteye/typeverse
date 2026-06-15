import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type NeonVariant = 'cyan' | 'pink' | 'purple' | 'gold';
type NeonSize = 'sm' | 'md' | 'lg';

interface NeonButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: NeonVariant;
  size?: NeonSize;
  disabled?: boolean;
  className?: string;
}

const variantStyles: Record<NeonVariant, { border: string; glow: string; hoverGlow: string; text: string }> = {
  cyan: {
    border: 'border-neon-cyan/60',
    glow: 'shadow-[0_0_8px_rgba(0,245,212,0.3)]',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(0,245,212,0.6),0_0_40px_rgba(0,245,212,0.3)]',
    text: 'text-neon-cyan',
  },
  pink: {
    border: 'border-neon-pink/60',
    glow: 'shadow-[0_0_8px_rgba(247,37,133,0.3)]',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(247,37,133,0.6),0_0_40px_rgba(247,37,133,0.3)]',
    text: 'text-neon-pink',
  },
  purple: {
    border: 'border-neon-purple/60',
    glow: 'shadow-[0_0_8px_rgba(123,47,247,0.3)]',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(123,47,247,0.6),0_0_40px_rgba(123,47,247,0.3)]',
    text: 'text-neon-purple',
  },
  gold: {
    border: 'border-neon-gold/60',
    glow: 'shadow-[0_0_8px_rgba(255,195,0,0.3)]',
    hoverGlow: 'hover:shadow-[0_0_20px_rgba(255,195,0,0.6),0_0_40px_rgba(255,195,0,0.3)]',
    text: 'text-neon-gold',
  },
};

const sizeStyles: Record<NeonSize, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-base',
  lg: 'px-8 py-3.5 text-lg',
};

export default function NeonButton({
  children,
  onClick,
  variant = 'cyan',
  size = 'md',
  disabled = false,
  className,
}: NeonButtonProps) {
  const v = variantStyles[variant];

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.05 }}
      whileTap={disabled ? undefined : { scale: 0.95 }}
      className={cn(
        'rounded-lg border-2 font-orbitron font-semibold uppercase tracking-wider',
        'bg-cyber-surface/80 backdrop-blur-sm',
        'transition-shadow duration-300',
        v.border,
        v.glow,
        v.hoverGlow,
        v.text,
        sizeStyles[size],
        disabled && 'opacity-40 cursor-not-allowed',
        className,
      )}
    >
      {children}
    </motion.button>
  );
}
