import { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ArrowLeft, Flame } from 'lucide-react';
import { useGameStore, useUserStore, useStatsStore } from '@/stores';
import { getRandomEntries } from '@/data';
import type { Difficulty, GameRecord } from '@/types';
import GameResult from '@/components/GameResult';

interface FallingWord {
  id: number;
  text: string;
  x: number;
  y: number;
  speed: number;
  matched: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const SPEED_MAP: Record<Difficulty, [number, number]> = {
  easy: [1, 2],
  medium: [2, 3],
  hard: [3, 5],
};

const SPAWN_INTERVAL: Record<Difficulty, number> = {
  easy: 2500,
  medium: 1800,
  hard: 1200,
};

export default function WordRain() {
  const navigate = useNavigate();
  const {
    language, difficulty, score, combo, maxCombo,
    errorCount, correctCount, startTime,
    startGame, endGame, incrementScore, incrementCombo,
    resetCombo, addError, addCorrect, reset,
  } = useGameStore();
  const { user, addExperience } = useUserStore();
  const { addRecord, checkAchievements } = useStatsStore();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wordsRef = useRef<FallingWord[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const nextIdRef = useRef(0);
  const rafRef = useRef(0);
  const spawnTimerRef = useRef<ReturnType<typeof setInterval>>();
  const corpusRef = useRef<string[]>([]);
  const corpusIdxRef = useRef(0);

  const [phase, setPhase] = useState<'countdown' | 'playing' | 'over'>('countdown');
  const [countdown, setCountdown] = useState(3);
  const [inputVal, setInputVal] = useState('');
  const [lives, setLives] = useState(3);
  const [gameResult, setGameResult] = useState<GameRecord | null>(null);

  const loadCorpus = useCallback(() => {
    const entries = getRandomEntries(language, difficulty, 50);
    corpusRef.current = entries.map((e) => e.text);
    corpusIdxRef.current = 0;
  }, [language, difficulty]);

  const getNextWord = useCallback((): string => {
    if (corpusRef.current.length === 0) return 'word';
    const word = corpusRef.current[corpusIdxRef.current % corpusRef.current.length];
    corpusIdxRef.current++;
    if (corpusIdxRef.current >= corpusRef.current.length * 0.8) loadCorpus();
    return word;
  }, [loadCorpus]);

  const spawnWord = useCallback(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const [minSpd, maxSpd] = SPEED_MAP[difficulty];
    wordsRef.current.push({
      id: nextIdRef.current++,
      text: getNextWord(),
      x: Math.random() * (canvas.width - 150) + 20,
      y: -30,
      speed: minSpd + Math.random() * (maxSpd - minSpd),
      matched: false,
    });
  }, [difficulty, getNextWord]);

  const explodeWord = useCallback((word: FallingWord) => {
    const colors = ['#00F5D4', '#F72585', '#7B2FF7', '#FFC300'];
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20;
      const speed = 2 + Math.random() * 4;
      particlesRef.current.push({
        x: word.x + 40,
        y: word.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }, []);

  // Game loop
  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    ctx.fillStyle = '#0A0E17';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid lines for cyberpunk feel
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.03)';
    ctx.lineWidth = 1;
    for (let y = 0; y < canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Update & draw falling words
    const bottomLine = canvas.height - 60;
    wordsRef.current = wordsRef.current.filter((w) => {
      if (w.matched) return false;
      w.y += w.speed;
      if (w.y >= bottomLine) {
        setLives((prev) => {
          const next = prev - 1;
          if (next <= 0) setPhase('over');
          return next;
        });
        addError();
        resetCombo();
        return false;
      }
      // Neon glow trail
      ctx.shadowColor = '#00F5D4';
      ctx.shadowBlur = 15;
      ctx.font = '20px Orbitron, monospace';
      ctx.fillStyle = '#00F5D4';
      ctx.fillText(w.text, w.x, w.y);
      ctx.shadowBlur = 0;
      // Trail
      ctx.fillStyle = 'rgba(0, 245, 212, 0.15)';
      ctx.fillText(w.text, w.x, w.y - 8);
      return true;
    });

    // Update & draw particles
    particlesRef.current = particlesRef.current.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.025;
      if (p.life <= 0) return false;
      ctx.globalAlpha = p.life;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      return true;
    });

    // Bottom line
    ctx.strokeStyle = 'rgba(247, 37, 133, 0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.moveTo(0, bottomLine);
    ctx.lineTo(canvas.width, bottomLine);
    ctx.stroke();
    ctx.setLineDash([]);

    if (phase === 'playing') {
      rafRef.current = requestAnimationFrame(gameLoop);
    }
  }, [phase, addError, resetCombo]);

  // Countdown
  useEffect(() => {
    if (phase !== 'countdown') return;
    loadCorpus();
    startGame('word-rain');
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setPhase('playing');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, loadCorpus, startGame]);

  // Start game loop
  useEffect(() => {
    if (phase === 'playing') {
      spawnWord();
      spawnTimerRef.current = setInterval(spawnWord, SPAWN_INTERVAL[difficulty]);
      rafRef.current = requestAnimationFrame(gameLoop);
      inputRef.current?.focus();
    }
    return () => {
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
      cancelAnimationFrame(rafRef.current);
    };
  }, [phase, difficulty, spawnWord, gameLoop]);

  // Game over
  useEffect(() => {
    if (phase !== 'over') return;
    endGame();
    cancelAnimationFrame(rafRef.current);
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);

    const duration = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
    const wpm = duration > 0 ? Math.round((correctCount / duration) * 60) : 0;
    const total = correctCount + errorCount;
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    const record: GameRecord = {
      id: Date.now().toString(),
      userId: user?.id ?? 'guest',
      gameType: 'word-rain',
      language,
      difficulty,
      score,
      wpm,
      accuracy,
      duration,
      errorCount,
      combo: maxCombo,
      createdAt: new Date().toISOString(),
    };
    setGameResult(record);
    addRecord(record);
    addExperience(score);
    if (user) checkAchievements(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const handleInput = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== 'Enter' || !inputVal.trim()) return;
      const typed = inputVal.trim().toLowerCase();
      const matchIdx = wordsRef.current.findIndex(
        (w) => w.text.toLowerCase() === typed && !w.matched
      );
      if (matchIdx >= 0) {
        const word = wordsRef.current[matchIdx];
        word.matched = true;
        explodeWord(word);
        incrementCombo();
        incrementScore(10 * (combo + 1));
        addCorrect();
      } else {
        addError();
        resetCombo();
      }
      setInputVal('');
    },
    [inputVal, combo, explodeWord, incrementCombo, incrementScore, addCorrect, addError, resetCombo]
  );

  const handlePlayAgain = () => {
    wordsRef.current = [];
    particlesRef.current = [];
    setLives(3);
    setInputVal('');
    setGameResult(null);
    reset();
    setCountdown(3);
    setPhase('countdown');
  };

  return (
    <div className="relative w-full h-screen bg-cyber-bg overflow-hidden">
      {/* HUD */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-6 py-3">
        <div className="font-orbitron text-neon-cyan text-xl neon-text-cyan">
          {score}
        </div>
        <div className="flex items-center gap-2 font-orbitron">
          {combo > 5 && (
            <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 0.5 }}>
              <Flame className="text-neon-gold" size={24} />
            </motion.span>
          )}
          <span className={`text-lg ${combo > 5 ? 'text-neon-gold neon-text-gold' : 'text-gray-400'}`}>
            x{combo}
          </span>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <Heart
              key={i}
              size={24}
              className={i < lives ? 'text-neon-pink fill-neon-pink' : 'text-gray-600'}
            />
          ))}
        </div>
      </div>

      {/* Back button */}
      <button
        onClick={() => { reset(); navigate('/lobby'); }}
        className="absolute top-3 left-3 z-20 text-gray-400 hover:text-neon-cyan transition-colors mt-10"
      >
        <ArrowLeft size={20} />
      </button>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />

      {/* Input area */}
      {phase === 'playing' && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-full max-w-md px-4">
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleInput}
            className="game-input w-full text-center"
            placeholder="输入单词后按回车..."
            autoComplete="off"
          />
        </div>
      )}

      {/* Countdown overlay */}
      <AnimatePresence>
        {phase === 'countdown' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-cyber-bg/80"
          >
            <motion.div
              key={countdown}
              initial={{ scale: 2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="text-8xl font-orbitron font-bold text-neon-cyan neon-text-cyan"
            >
              {countdown}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Result */}
      {gameResult && (
        <GameResult
          score={gameResult.score}
          wpm={gameResult.wpm}
          accuracy={gameResult.accuracy}
          duration={gameResult.duration}
          combo={gameResult.combo}
          errors={gameResult.errorCount}
          onPlayAgain={handlePlayAgain}
          onBack={() => { reset(); navigate('/lobby'); }}
        />
      )}
    </div>
  );
}
