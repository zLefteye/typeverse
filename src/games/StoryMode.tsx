import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameStore, useUserStore, useStatsStore } from '@/stores';
import type { StorySegment, Language, GameRecord } from '@/types';
import GlassCard from '@/components/GlassCard';
import NeonButton from '@/components/NeonButton';
import TypingEffect from '@/components/TypingEffect';
import GameResult from '@/components/GameResult';

const STORIES: Record<Language, { title: string; emoji: string; segments: StorySegment[] }> = {
  zh: {
    title: '星际探险', emoji: '🧑‍🚀',
    segments: [
      { id: 'zh-1', narrative: '2157年，人类终于突破了光速的限制。你被选为第一批星际探险家，驾驶飞船驶向未知的星系...', targetText: '启动引擎', successNext: 'zh-2', failNext: 'zh-fail' },
      { id: 'zh-2', narrative: '飞船穿越虫洞，来到一个陌生的星系。雷达探测到前方有一颗宜居行星，但信号十分微弱...', speaker: '导航员', speakerEmoji: '🧑‍🚀', targetText: '前往探测', successNext: 'zh-3', failNext: 'zh-fail' },
      { id: 'zh-3', narrative: '降落在这颗星球上，你发现了古老的外星文明遗迹。墙壁上刻满了神秘的符文，似乎在诉说着什么...', speaker: '科学家', speakerEmoji: '🔬', targetText: '解读符文', successNext: 'zh-4', failNext: 'zh-fail' },
      { id: 'zh-4', narrative: '符文揭示了一个惊天秘密：这个文明曾掌握时空之力，但因滥用而毁灭。他们的警告回荡在废墟中...', targetText: '记录警告', successNext: 'zh-end', failNext: 'zh-fail' },
      { id: 'zh-end', narrative: '你带着珍贵的发现踏上归途。人类将铭记这个教训，谨慎地走向星辰大海。探险，永不止步。', targetText: '返航地球', successNext: null, failNext: null },
      { id: 'zh-fail', narrative: '系统故障，飞船偏离航线...你需要重新校准导航系统。', targetText: '重新校准', successNext: 'zh-1', failNext: 'zh-fail' },
    ],
  },
  en: {
    title: 'Neon Detective', emoji: '🕵️',
    segments: [
      { id: 'en-1', narrative: 'Rain hammers the neon-lit streets of Neo Tokyo. A mysterious client slides a data chip across the table...', targetText: 'accept the case', successNext: 'en-2', failNext: 'en-fail' },
      { id: 'en-2', narrative: 'The chip contains coordinates to an abandoned lab. Your neural implant buzzes with encrypted signals...', speaker: 'AI Partner', speakerEmoji: '🤖', targetText: 'decrypt the signal', successNext: 'en-3', failNext: 'en-fail' },
      { id: 'en-3', narrative: 'Inside the lab, holographic screens flicker to life. A conspiracy that reaches the highest levels of the megacorp unfolds before you...', speaker: 'Informant', speakerEmoji: '👤', targetText: 'download the evidence', successNext: 'en-4', failNext: 'en-fail' },
      { id: 'en-4', narrative: 'With evidence secured, corporate enforcers breach the lab. Time to make your escape through the ventilation shafts...', targetText: 'escape the building', successNext: 'en-end', failNext: 'en-fail' },
      { id: 'en-end', narrative: 'The truth is broadcast across the net. The megacorp falls. In the neon rain, justice prevails. Case closed.', targetText: 'close the case', successNext: null, failNext: null },
      { id: 'en-fail', narrative: 'Your neural implant glitches. The data is corrupted. You need to reboot and try again...', targetText: 'reboot system', successNext: 'en-1', failNext: 'en-fail' },
    ],
  },
  ja: {
    title: '侍の旅', emoji: '⚔️',
    segments: [
      { id: 'ja-1', narrative: '戦国の世、あなたは流浪の侍として道を歩む。ある日、傷ついた村人が助けを求めて走ってきた...', targetText: '助けに行く', successNext: 'ja-2', failNext: 'ja-fail' },
      { id: 'ja-2', narrative: '村は山山賊に襲われていた。村の長老が語るには、伝説の刀が山賊を退けられるという...', speaker: '長老', speakerEmoji: '👴', targetText: '刀を探す', successNext: 'ja-3', failNext: 'ja-fail' },
      { id: 'ja-3', narrative: '古き神社の奥で、刀が静かに眠っていた。しかし、刀を手にするには試練に挑まねばならない...', speaker: '守護者', speakerEmoji: '⛩️', targetText: '試練に挑む', successNext: 'ja-4', failNext: 'ja-fail' },
      { id: 'ja-4', narrative: '試練を乗り越え、伝説の刀を手に入れた。山賊の砦へ向かい、村の平和を取り戻す時が来た...', targetText: '砦へ向かう', successNext: 'ja-end', failNext: 'ja-fail' },
      { id: 'ja-end', narrative: '見事山賊を討ち破り、村に平和が戻った。侍の魂は、永遠に語り継がれる。', targetText: '帰還する', successNext: null, failNext: null },
      { id: 'ja-fail', narrative: '集中が途切れた。精神を統め直す必要がある...', targetText: '瞑想する', successNext: 'ja-1', failNext: 'ja-fail' },
    ],
  },
  ko: {
    title: '서울의 비밀', emoji: '🏙️',
    segments: [
      { id: 'ko-1', narrative: '2089년의 서울, 네온 불빛 아래 숨겨진 비밀을 쫓는 해커. 오늘 밤, 의문의 메시지가 도착했다...', targetText: '메시지 확인', successNext: 'ko-2', failNext: 'ko-fail' },
      { id: 'ko-2', narrative: '메시지는 지하 네트워크로의 접속 코드. 접속하자 거대한 기업의 은밀한 프로젝트가 드러났다...', speaker: '정보원', speakerEmoji: '🕵️', targetText: '데이터 해킹', successNext: 'ko-3', failNext: 'ko-fail' },
      { id: 'ko-3', narrative: '해킹 성공! 하지만 보안 시스템이 당신을 추적하기 시작했다. 서버에서 빠져나와야 한다...', speaker: '동료 해커', speakerEmoji: '💻', targetText: '로그아웃', successNext: 'ko-4', failNext: 'ko-fail' },
      { id: 'ko-4', narrative: '증거를 손에 넣은 당신. 서울의 거리를 달리며 진실을 세상에 알릴 준비를 한다...', targetText: '공개하다', successNext: 'ko-end', failNext: 'ko-fail' },
      { id: 'ko-end', narrative: '진실이 밝혀지고 서울에 새로운 아침이 밝았다. 비밀은 이제 빛 아래 놓여있다.', targetText: '끝내다', successNext: null, failNext: null },
      { id: 'ko-fail', narrative: '연결이 끊겼다. 시스템을 재시작해야 한다...', targetText: '재시작', successNext: 'ko-1', failNext: 'ko-fail' },
    ],
  },
};

export default function StoryMode() {
  const navigate = useNavigate();
  const { language, difficulty, startGame, endGame, score, combo, maxCombo, incrementScore, incrementCombo, resetCombo, addError, addCorrect, errorCount, correctCount, reset } = useGameStore();
  const { user, addExperience } = useUserStore();
  const { addRecord } = useStatsStore();

  const story = STORIES[language];
  const [currentId, setCurrentId] = useState(story.segments[0].id);
  const [input, setInput] = useState('');
  const [segmentErrors, setSegmentErrors] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [completedSegments, setCompletedSegments] = useState(0);
  const [narrativeDone, setNarrativeDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const segment = story.segments.find(s => s.id === currentId)!;
  const segmentIndex = story.segments.indexOf(segment);
  const totalSegments = story.segments.filter(s => !s.id.includes('fail')).length;

  const finishGame = useCallback(() => {
    endGame();
    setGameOver(true);
    const duration = Math.round((Date.now() - startTime) / 1000);
    const wpm = duration > 0 ? Math.round((correctCount * 60) / duration / 5) : 0;
    const accuracy = (correctCount + errorCount) > 0 ? Math.round((correctCount / (correctCount + errorCount)) * 100) : 100;
    const record: GameRecord = {
      id: Date.now().toString(), userId: user?.id ?? 'guest', gameType: 'story-mode',
      language, difficulty, score, wpm, accuracy, duration, errorCount, combo: maxCombo,
      createdAt: new Date().toISOString(),
    };
    addRecord(record);
    addExperience(score);
  }, [startTime, correctCount, errorCount, score, maxCombo, language, difficulty, user, endGame, addRecord, addExperience]);

  const advanceSegment = useCallback((nextId: string | null) => {
    if (nextId === null) { finishGame(); return; }
    setCurrentId(nextId);
    setInput('');
    setSegmentErrors(0);
    setNarrativeDone(false);
    setCompletedSegments(prev => prev + 1);
  }, [finishGame]);

  const handleInput = useCallback((value: string) => {
    const target = segment.targetText;
    const newInput = value.slice(0, target.length);
    setInput(newInput);

    if (newInput.length > 0 && newInput.length <= target.length) {
      const lastChar = newInput[newInput.length - 1];
      const expectedChar = target[newInput.length - 1];
      if (lastChar === expectedChar) {
        addCorrect();
        incrementScore(5);
        incrementCombo();
      } else {
        addError();
        resetCombo();
        setSegmentErrors(prev => {
          const next = prev + 1;
          if (next >= 3 && segment.failNext) { advanceSegment(segment.failNext); }
          return next;
        });
      }
    }

    if (newInput === target) {
      incrementScore(50);
      setTimeout(() => advanceSegment(segment.successNext), 400);
    }
  }, [segment, addCorrect, addError, incrementScore, incrementCombo, resetCombo, advanceSegment]);

  useEffect(() => {
    if (!started) { startGame('story-mode'); setStartTime(Date.now()); setStarted(true); }
  }, [started, startGame]);

  useEffect(() => { inputRef.current?.focus(); }, [currentId]);
  useEffect(() => () => { reset(); }, [reset]);

  const handlePlayAgain = () => { reset(); setGameOver(false); setStarted(false); setCurrentId(story.segments[0].id); setInput(''); setSegmentErrors(0); setCompletedSegments(0); setNarrativeDone(false); };
  const handleBack = () => { reset(); navigate('/lobby'); };

  const duration = startTime > 0 ? Math.round((Date.now() - startTime) / 1000) : 0;
  const wpm = duration > 0 ? Math.round((correctCount * 60) / duration / 5) : 0;
  const accuracy = (correctCount + errorCount) > 0 ? Math.round((correctCount / (correctCount + errorCount)) * 100) : 100;

  const renderTarget = () => {
    const target = segment.targetText;
    return (
      <div className="font-noto text-2xl tracking-wider leading-relaxed">
        {target.split('').map((char, i) => {
          let cls = 'text-gray-500';
          if (i < input.length) cls = input[i] === char ? 'text-neon-cyan' : 'text-neon-red';
          return <span key={i} className={cls}>{char}</span>;
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-cyber-bg p-4 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 px-2">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{story.emoji}</span>
          <div>
            <h2 className="text-lg font-orbitron text-neon-cyan neon-text-cyan">{story.title}</h2>
            <p className="text-xs text-gray-400">章节 {completedSegments + 1} / {totalSegments}</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="text-center"><p className="text-xs text-gray-400 font-orbitron">得分</p><p className="text-xl font-orbitron text-neon-cyan">{score}</p></div>
          <div className="text-center"><p className="text-xs text-gray-400 font-orbitron">连击</p><p className="text-xl font-orbitron text-neon-gold">{combo}x</p></div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1 bg-cyber-surface rounded mb-4">
        <motion.div className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple rounded" initial={{ width: 0 }}
          animate={{ width: `${(completedSegments / totalSegments) * 100}%` }} transition={{ duration: 0.5 }} />
      </div>

      {/* Main content */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Narrative */}
        <GlassCard className="p-6 flex flex-col" neonBorder="purple">
          <div className="flex-1">
            {segment.speaker && (
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">{segment.speakerEmoji}</span>
                <span className="text-sm font-orbitron text-neon-purple">{segment.speaker}</span>
              </div>
            )}
            <div className="text-gray-200 font-noto text-lg leading-relaxed">
              <TypingEffect text={segment.narrative} speed={40} onComplete={() => setNarrativeDone(true)} />
            </div>
          </div>
        </GlassCard>

        {/* Typing area */}
        <GlassCard className="p-6 flex flex-col" neonBorder="cyan">
          <p className="text-xs text-gray-400 font-orbitron mb-4">输入以下内容：</p>
          <div className="flex-1 flex items-center justify-center mb-6">{renderTarget()}</div>
          <input ref={inputRef} value={input} onChange={e => handleInput(e.target.value)}
            className="game-input w-full" placeholder="开始输入..." autoFocus disabled={gameOver} />
          {segmentErrors > 0 && (
            <p className="text-xs text-neon-pink mt-2 font-noto">本段错误: {segmentErrors}/3</p>
          )}
        </GlassCard>
      </div>

      <div className="flex justify-end gap-2">
        <NeonButton variant="pink" onClick={handleBack}>返回</NeonButton>
      </div>

      {gameOver && (
        <GameResult score={score} wpm={wpm} accuracy={accuracy} duration={duration}
          combo={maxCombo} errors={errorCount} onPlayAgain={handlePlayAgain} onBack={handleBack} />
      )}
    </div>
  );
}
