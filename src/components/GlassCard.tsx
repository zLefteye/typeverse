import { useRef, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type NeonBorder = 'cyan' | 'pink' | 'purple' | 'none';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover3d?: boolean;
  neonBorder?: NeonBorder;
}

const neonBorderStyles: Record<Exclude<NeonBorder, 'none'>, string> = {
  cyan: 'neon-border-cyan border-neon-cyan/40',
  pink: 'neon-border-pink border-neon-pink/40',
  purple: 'border-neon-purple/40 shadow-[0_0_5px_#7B2FF7,inset_0_0_5px_rgba(123,47,247,0.1)]',
};

export default function GlassCard({
  children,
  className,
  hover3d = false,
  neonBorder = 'none',
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!hover3d || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;
    cardRef.current.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  const handleMouseLeave = () => {
    if (!hover3d || !cardRef.current) return;
    cardRef.current.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)';
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'glass-panel p-6 transition-transform duration-200 ease-out',
        neonBorder !== 'none' && neonBorderStyles[neonBorder],
        hover3d && 'cursor-default',
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
