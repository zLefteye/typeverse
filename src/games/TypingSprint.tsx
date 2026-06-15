import { useRef, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Zap, Target, Clock } from 'lucide-react';
import { useGameStore, useUserStore, useStatsStore } from '@/stores';
import { getRandomEntries } from '@/data';
import type { Difficulty, GameRecord } from '@/types';
import GameResult from '@/components/GameResult';

const TIME_MAP: Record<Difficulty, number> = { easy: 120, medium: 90, hard: 60 };
const LENGTH_MAP: Record<Difficulty, number> = { easy: 5, medium: 8, hard: 12 };

export default function TypingSprint() {
  const navigate = useNavigate();
  const {
    language, difficulty, maxCombo,
    errorCount, startTime,
    startGame, endGame, incrementCombo,
    resetCombo, addError, addCorrect, reset,
  } = useGameStore();
  const { user, addExperience } = useUserStore();
  const { addRecord, checkAchievements } = useStatsStore();

  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  const [phase, setPhase] = useState<'countdown' | 'playing' | 'over'>('countdown');
  const [countdown, setCountdown] = useState(3);
  const [targetText, setTargetText] = useState('');
  const [typedIndex, setTypedIndex] = useState(0);
  const [charResults, setCharResults] = useState<boolean[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [gameResult, setGameResult] = useState<GameRecord | null>(null);

  const loadText = useCallback(() => {
    const entries = getRandomEntries(language, difficulty, LENGTH_MAP[difficulty]);
    return entries.map((e) => e.text).join(' ');
  }, [language, difficulty]);

  // Countdown
  useEffect(() => {
    if (phase !== 'countdown') return;
    const text = loadText();
    setTargetText(text);
    setCharResults(new Array(text.length).fill(false));
    setTypedIndex(0);
    const totalTime = TIME_MAP[difficulty];
    setTimeLeft(totalTime);
    startGame('typing-sprint');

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
  }, [phase, loadText, difficulty, startGame]);

  // Timer countdown during play
  useEffect(() => {
    if (phase !== 'playing') return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase('over');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  // Focus input when playing
  useEffect(() => {
    if (phase === 'playing') inputRef.current?.focus();
  }, [phase]);

  // Game over
  useEffect(() => {
    if (phase !== 'over') return;
    endGame();
    if (timerRef.current) clearInterval(timerRef.current);

    const duration = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
    const correctChars = charResults.filter(Boolean).length;
    const elapsedMin = duration / 60 || 1 / 60;
    const wpm = Math.round((correctChars / 5) / elapsedMin);
    const total = charResults.filter((_, i) => i < typedIndex).length;
    const accuracy = total > 0 ? Math.round((correctChars / total) * 100) : 0;

    const record: GameRecord = {
      id: Date.now().toString(),
      userId: user?.id ?? 'guest',
      gameType: 'typing-sprint',
      language,
      difficulty,
      score: correctChars * 2,
      wpm,
      accuracy,
      duration,
      errorCount,
      combo: maxCombo,
      createdAt: new Date().toISOString(),
    };
    setGameResult(record);
    addRecord(record);
    addExperience(record.score);
    if (user) checkAchievements(user.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (phase !== 'playing' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        return;
      }
      if (e.key.length !== 1) return;

      const idx = typedIndex;
      if (idx >= targetText.length) return;

      const isCorrect = e.key === targetText[idx];
      setCharResults((prev) => {
        const next = [...prev];
        next[idx] = isCorrect;
        return next;
      });
      setTypedIndex(idx + 1);

      if (isCorrect) {
        addCorrect();
        incrementCombo();
      } else {
        addError();
        resetCombo();
      }

      // Check if text completed
      if (idx + 1 >= targetText.length) {
        setPhase('over');
      }
    },
    [phase, typedIndex, targetText, addCorrect, addError, incrementCombo, resetCombo]
  );

  const handlePlayAgain = () => {
    setGameResult(null);
    reset();
    setCountdown(3);
    setPhase('countdown');
  };

  const elapsed = startTime ? (Date.now() - startTime) / 60000 : 0;
  const correctChars = charResults.filter(Boolean).length;
  const liveWpm = elapsed > 0 ? Math.round((correctChars / 5) / elapsed) : 0;
  const typedTotal = charResults.filter((_, i) => i < typedIndex).length;
  const liveAccuracy = typedTotal > 0 ? Math.round((correctChars / typedTotal) * 100) : 100;
  const progress = targetText.length > 0 ? (typedIndex / targetText.length) * 100 : 0;

  return (
    <div className="relative w-full h-screen bg-cyber-bg flex flex-col overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 z-10">
        <button
          onClick={() => { reset(); navigate('/lobby'); }}
          className="text-gray-400 hover:text-neon-cyan transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex items-center gap-6 font-orbitron text-sm">
          <span className="flex items-center gap-1.5 text-neon-cyan">
            <Zap size={16} /> {liveWpm} WPM
          </span>
          <span className="flex items-center gap-1.5 text-neon-green">
            <Target size={16} /> {liveAccuracy}%
          </span>
          <span className="flex items-center gap-1.5 text-neon-pink">
            <Clock size={16} /> {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </span>
        </div>
        <div className="w-5" />
      </div>

      {/* Progress bar */}
      <div className="px-6">
        <div className="h-1 bg-cyber-surface rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple"
            style={{ width: `${progress}%` }}
            transition={{ duration: 0.15 }}
          />
        </div>
      </div>

      {/* Text area */}
      <div className="flex-1 flex items-center justify-center px-8 py-6">
        <div className="max-w-3xl w-full text-2xl leading-relaxed font-noto select-none">
          {targetText.split('').map((char, i) => {
            let color = 'text-gray-500';
            const style: React.CSSProperties = {};
            if (i < typedIndex) {
              color = charResults[i] ? 'text-neon-green' : 'text-neon-red';
              if (!charResults[i]) style.textDecoration = 'underline';
            }
            if (i === typedIndex && phase === 'playing') {
              color = 'text-neon-cyan';
              style.textShadow = '0 0 10px #00F5D4, 0 0 20px #00F5D4';
            }
            return (
              <span key={i} className={color} style={style}>
                {char}
              </span>
            );
          })}
        </div>
      </div>

      {/* Hidden input */}
      <input
        ref={inputRef}
        type="text"
        className="absolute opacity-0 w-0 h-0"
        onKeyDown={handleKeyDown}
        onBlur={() => phase === 'playing' && inputRef.current?.focus()}
        autoComplete="off"
      />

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
