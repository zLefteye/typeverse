import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore, useUserStore, useStatsStore } from '@/stores';
import { getRandomEntries } from '@/data';
import type { BlockItem, BlockColor, GameRecord } from '@/types';
import GlassCard from '@/components/GlassCard';
import NeonButton from '@/components/NeonButton';
import GameResult from '@/components/GameResult';

const NEON_COLORS: BlockColor[] = ['cyan', 'pink', 'purple', 'gold', 'green'];
const COLOR_BORDER: Record<BlockColor, string> = {
  cyan: 'border-neon-cyan/60 shadow-[0_0_8px_rgba(0,245,212,0.4)]',
  pink: 'border-neon-pink/60 shadow-[0_0_8px_rgba(247,37,133,0.4)]',
  purple: 'border-neon-purple/60 shadow-[0_0_8px_rgba(123,47,247,0.4)]',
  gold: 'border-neon-gold/60 shadow-[0_0_8px_rgba(255,195,0,0.4)]',
  green: 'border-neon-green/60 shadow-[0_0_8px_rgba(0,230,118,0.4)]',
};
const COLOR_TEXT: Record<BlockColor, string> = {
  cyan: 'text-neon-cyan', pink: 'text-neon-pink', purple: 'text-neon-purple',
  gold: 'text-neon-gold', green: 'text-neon-green',
};

const GRID = { easy: { cols: 6, rows: 4 }, medium: { cols: 6, rows: 5 }, hard: { cols: 8, rows: 6 } };
const TIMER = { easy: 60, medium: 45, hard: 30 };
const SPAWN_INTERVAL = { easy: 5000, medium: 3000, hard: 2000 };

function makeBlock(text: string, row: number, col: number): BlockItem {
  return { id: `${row}-${col}-${Date.now()}-${Math.random()}`, text, color: NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)], row, col };
}

export default function BlockBuster() {
  const navigate = useNavigate();
  const { language, difficulty, startGame, endGame, score, combo, maxCombo, incrementScore, incrementCombo, resetCombo, addError, addCorrect, errorCount, correctCount, reset } = useGameStore();
  const { user, addExperience } = useUserStore();
  const { addRecord } = useStatsStore();

  const { cols, rows } = GRID[difficulty];
  const totalTime = TIMER[difficulty];
  const spawnMs = SPAWN_INTERVAL[difficulty];

  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(totalTime);
  const [eliminated, setEliminated] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const spawnTimerRef = useRef<ReturnType<typeof setInterval>>();
  const gameTimerRef = useRef<ReturnType<typeof setInterval>>();

  const initGrid = useCallback(() => {
    const entries = getRandomEntries(language, difficulty, rows * cols);
    const grid: BlockItem[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const entry = entries[(r * cols + c) % entries.length];
        grid.push(makeBlock(entry.text, r, c));
      }
    }
    setBlocks(grid);
  }, [language, difficulty, rows, cols]);

  const spawnRow = useCallback(() => {
    const entries = getRandomEntries(language, difficulty, cols);
    setBlocks(prev => {
      const maxRow = prev.length > 0 ? Math.max(...prev.map(b => b.row)) : -1;
      const newRow = entries.map((e, c) => makeBlock(e.text, maxRow + 1, c));
      return [...prev, ...newRow];
    });
  }, [language, difficulty, cols]);

  const findChain = useCallback((grid: BlockItem[], target: BlockItem): BlockItem[] => {
    const visited = new Set<string>();
    const chain: BlockItem[] = [];
    const queue = [target];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const key = `${cur.row}-${cur.col}`;
      if (visited.has(key)) continue;
      visited.add(key);
      chain.push(cur);
      const neighbors = grid.filter(b =>
        !visited.has(`${b.row}-${b.col}`) && b.color === cur.color &&
        ((Math.abs(b.row - cur.row) === 1 && b.col === cur.col) ||
         (Math.abs(b.col - cur.col) === 1 && b.row === cur.row))
      );
      queue.push(...neighbors);
    }
    return chain;
  }, []);

  const handleSubmit = useCallback(() => {
    if (!input.trim()) return;
    const match = blocks.find(b => b.text === input.trim());
    if (match) {
      const chain = findChain(blocks, match);
      const multiplier = chain.length;
      const points = chain.length * 10 * multiplier;
      incrementScore(points);
      incrementCombo();
      addCorrect();
      setEliminated(prev => prev + chain.length);
      setBlocks(prev => prev.filter(b => !chain.some(c => c.id === b.id)));
    } else {
      addError();
      resetCombo();
    }
    setInput('');
  }, [input, blocks, findChain, incrementScore, incrementCombo, addCorrect, addError, resetCombo]);

  const finishGame = useCallback(() => {
    endGame();
    setGameOver(true);
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    if (gameTimerRef.current) clearInterval(gameTimerRef.current);
    const duration = totalTime - timeLeft;
    const totalChars = blocks.reduce((s, b) => s + b.text.length, 0);
    const wpm = duration > 0 ? Math.round((correctCount * 60) / duration / 5) : 0;
    const accuracy = (correctCount + errorCount) > 0 ? Math.round((correctCount / (correctCount + errorCount)) * 100) : 100;
    const record: GameRecord = {
      id: Date.now().toString(), userId: user?.id ?? 'guest', gameType: 'block-buster',
      language, difficulty, score, wpm, accuracy, duration, errorCount, combo: maxCombo,
      createdAt: new Date().toISOString(),
    };
    addRecord(record);
    addExperience(score);
  }, [totalTime, timeLeft, correctCount, errorCount, score, maxCombo, language, difficulty, user, endGame, addRecord, addExperience, blocks]);

  useEffect(() => {
    if (!started) { startGame('block-buster'); initGrid(); setStarted(true); }
  }, [started, startGame, initGrid]);

  useEffect(() => {
    if (gameOver) return;
    gameTimerRef.current = setInterval(() => {
      setTimeLeft(prev => { if (prev <= 1) { return 0; } return prev - 1; });
    }, 1000);
    return () => { if (gameTimerRef.current) clearInterval(gameTimerRef.current); };
  }, [gameOver]);

  useEffect(() => {
    if (timeLeft <= 0 && started && !gameOver) finishGame();
  }, [timeLeft, started, gameOver, finishGame]);

  useEffect(() => {
    if (gameOver) return;
    spawnTimerRef.current = setInterval(spawnRow, spawnMs);
    return () => { if (spawnTimerRef.current) clearInterval(spawnTimerRef.current); };
  }, [gameOver, spawnRow, spawnMs]);

  useEffect(() => () => { reset(); }, [reset]);

  const handlePlayAgain = () => { reset(); setGameOver(false); setStarted(false); setTimeLeft(totalTime); setEliminated(0); setInput(''); };
  const handleBack = () => { reset(); navigate('/lobby'); };

  const duration = totalTime - timeLeft;
  const wpm = duration > 0 ? Math.round((correctCount * 60) / duration / 5) : 0;
  const accuracy = (correctCount + errorCount) > 0 ? Math.round((correctCount / (correctCount + errorCount)) * 100) : 100;

  return (
    <div className="min-h-screen bg-cyber-bg p-4 flex flex-col" onClick={() => inputRef.current?.focus()}>
      {/* HUD */}
      <div className="flex justify-between items-center mb-4 px-2">
        <div className="flex gap-6">
          <div className="text-center"><p className="text-xs text-gray-400 font-orbitron">得分</p><p className="text-2xl font-orbitron text-neon-cyan neon-text-cyan">{score}</p></div>
          <div className="text-center"><p className="text-xs text-gray-400 font-orbitron">连击</p><p className="text-2xl font-orbitron text-neon-gold">{combo}x</p></div>
          <div className="text-center"><p className="text-xs text-gray-400 font-orbitron">消除</p><p className="text-2xl font-orbitron text-neon-green">{eliminated}</p></div>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400 font-orbitron">时间</p>
          <p className={`text-2xl font-orbitron ${timeLeft <= 10 ? 'text-neon-red neon-text-pink' : 'text-neon-purple'}`}>{timeLeft}s</p>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto mb-4">
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          <AnimatePresence>
            {blocks.map(block => (
              <motion.div key={block.id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.3, transition: { duration: 0.3 } }}>
                <GlassCard className={`p-2 text-center border-2 ${COLOR_BORDER[block.color]} cursor-default`}>
                  <span className={`text-sm font-noto font-bold ${COLOR_TEXT[block.color]}`}>{block.text}</span>
                </GlassCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSubmit(); }}
          className="game-input flex-1" placeholder="输入单词消除方块..." autoFocus />
        <NeonButton variant="cyan" onClick={handleSubmit}>消除</NeonButton>
        <NeonButton variant="pink" onClick={handleBack}>返回</NeonButton>
      </div>

      {gameOver && (
        <GameResult score={score} wpm={wpm} accuracy={accuracy} duration={duration}
          combo={maxCombo} errors={errorCount} onPlayAgain={handlePlayAgain} onBack={handleBack} />
      )}
    </div>
  );
}
