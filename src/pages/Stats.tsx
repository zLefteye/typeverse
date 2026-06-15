import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import { Zap, Target, Flame, Lock, Gamepad2 } from 'lucide-react';
import Layout from '@/components/Layout';
import GlassCard from '@/components/GlassCard';
import { useStatsStore } from '@/stores';
import type { Language, GameType, Achievement } from '@/types';
import { LANGUAGE_NAMES, GAME_NAMES, GAME_ICONS } from '@/types';

const LANGUAGES: Language[] = ['zh', 'en', 'ja', 'ko'];
const GAME_TYPES: GameType[] = ['word-rain', 'typing-sprint', 'block-buster', 'story-mode'];

const LANG_COLORS: Record<Language, string> = {
  zh: '#00F5D4', en: '#F72585', ja: '#7B2FF7', ko: '#FFC300',
};

const PIE_COLORS = ['#00F5D4', '#F72585', '#7B2FF7', '#FFC300'];

const ACHIEVEMENT_DEFS = [
  { type: 'first_game', name: '初次尝试', icon: '🎮', color: '#00F5D4' },
  { type: 'speed_demon', name: '速度恶魔', icon: '⚡', color: '#F72585' },
  { type: 'perfectionist', name: '完美主义', icon: '💎', color: '#7B2FF7' },
  { type: 'combo_master', name: '连击大师', icon: '🔥', color: '#FFC300' },
  { type: 'polyglot', name: '多语达人', icon: '🌍', color: '#00E676' },
  { type: 'marathon', name: '马拉松选手', icon: '🏃', color: '#00BCD4' },
  { type: 'rain_master', name: '雨中行者', icon: '🌧️', color: '#536DFE' },
  { type: 'sprint_king', name: '竞速之王', icon: '👑', color: '#FF9100' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function Stats() {
  const { records, achievements, getBestWpm, getAverageAccuracy } = useStatsStore();

  const totalGames = records.length;
  const bestWpm = getBestWpm();
  const avgAccuracy = getAverageAccuracy();
  const maxCombo = useMemo(
    () => (records.length ? Math.max(...records.map((r) => r.combo)) : 0),
    [records],
  );

  // WPM trend - last 20 records
  const wpmTrend = useMemo(() => {
    const sorted = [...records]
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .slice(-20);
    return sorted.map((r) => ({
      date: new Date(r.createdAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
      wpm: r.wpm,
    }));
  }, [records]);

  // Accuracy by language
  const accuracyByLang = useMemo(() => {
    return LANGUAGES.map((lang) => {
      const langRecords = records.filter((r) => r.language === lang);
      const avg = langRecords.length
        ? Math.round(langRecords.reduce((s, r) => s + r.accuracy, 0) / langRecords.length)
        : 0;
      return { language: LANGUAGE_NAMES[lang], accuracy: avg, fill: LANG_COLORS[lang] };
    });
  }, [records]);

  // Game type distribution
  const gameDistribution = useMemo(() => {
    return GAME_TYPES.map((gt) => ({
      name: GAME_NAMES[gt],
      value: records.filter((r) => r.gameType === gt).length,
    })).filter((d) => d.value > 0);
  }, [records]);

  // Recent 10 records
  const recentRecords = useMemo(() => {
    return [...records]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);
  }, [records]);

  // Achievement map
  const achievementMap = useMemo(() => {
    const map = new Map<string, Achievement>();
    achievements.forEach((a) => map.set(a.type, a));
    return map;
  }, [achievements]);

  if (records.length === 0) {
    return (
      <Layout>
        <div className="min-h-[80vh] flex flex-col items-center justify-center gap-6 px-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-6xl"
          >
            <Gamepad2 className="w-20 h-20 text-neon-cyan mx-auto" />
          </motion.div>
          <h2 className="font-orbitron text-2xl neon-text-cyan">暂无数据</h2>
          <p className="text-gray-400 text-center max-w-md">
            还没有游戏记录，快去玩几局吧！每一次练习都会让你的统计更加丰富 🚀
          </p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <motion.div
        className="max-w-7xl mx-auto px-4 py-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Title */}
        <motion.h1
          variants={itemVariants}
          className="font-orbitron text-3xl md:text-4xl font-bold neon-text-cyan mb-8"
        >
          统计中心
        </motion.h1>

        {/* Overview Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <GlassCard className="text-center">
            <Gamepad2 className="w-6 h-6 text-neon-cyan mx-auto mb-2" />
            <div className="text-2xl font-bold font-orbitron text-neon-cyan">{totalGames}</div>
            <div className="text-sm text-gray-400 mt-1">总局数</div>
          </GlassCard>
          <GlassCard className="text-center">
            <Zap className="w-6 h-6 text-neon-gold mx-auto mb-2" />
            <div className={`text-2xl font-bold font-orbitron ${bestWpm > 60 ? 'neon-text-gold' : 'text-white'}`}>
              {bestWpm}
            </div>
            <div className="text-sm text-gray-400 mt-1">最佳WPM</div>
          </GlassCard>
          <GlassCard className="text-center">
            <Target className="w-6 h-6 text-neon-pink mx-auto mb-2" />
            <div className="text-2xl font-bold font-orbitron text-neon-pink">{avgAccuracy}%</div>
            <div className="text-sm text-gray-400 mt-1">平均准确率</div>
          </GlassCard>
          <GlassCard className="text-center">
            <Flame className="w-6 h-6 text-neon-purple mx-auto mb-2" />
            <div className="text-2xl font-bold font-orbitron text-neon-purple">{maxCombo}</div>
            <div className="text-sm text-gray-400 mt-1">最高连击</div>
          </GlassCard>
        </motion.div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* WPM Trend */}
          <motion.div variants={itemVariants}>
            <GlassCard>
              <h3 className="font-orbitron text-lg text-neon-cyan mb-4">WPM 趋势</h3>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={wpmTrend}>
                  <defs>
                    <linearGradient id="wpmGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00F5D4" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#00F5D4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A3040" />
                  <XAxis dataKey="date" stroke="#6B7280" fontSize={12} />
                  <YAxis stroke="#6B7280" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: '#1A1F2E', border: '1px solid #2A3040',
                      borderRadius: '8px', color: '#fff', fontSize: '14px',
                    }}
                  />
                  <Area
                    type="monotone" dataKey="wpm" stroke="#00F5D4"
                    fill="url(#wpmGradient)" strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </GlassCard>
          </motion.div>

          {/* Accuracy by Language */}
          <motion.div variants={itemVariants}>
            <GlassCard>
              <h3 className="font-orbitron text-lg text-neon-pink mb-4">各语言准确率</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={accuracyByLang}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A3040" />
                  <XAxis dataKey="language" stroke="#6B7280" fontSize={12} />
                  <YAxis stroke="#6B7280" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      background: '#1A1F2E', border: '1px solid #2A3040',
                      borderRadius: '8px', color: '#fff', fontSize: '14px',
                    }}
                  />
                  <Bar dataKey="accuracy" radius={[4, 4, 0, 0]}>
                    {accuracyByLang.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </GlassCard>
          </motion.div>
        </div>

        {/* Game Distribution + Achievement Wall */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Game Distribution */}
          <motion.div variants={itemVariants}>
            <GlassCard>
              <h3 className="font-orbitron text-lg text-neon-purple mb-4">游戏类型分布</h3>
              {gameDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={gameDistribution}
                      cx="50%" cy="50%"
                      innerRadius={50} outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {gameDistribution.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: '#1A1F2E', border: '1px solid #2A3040',
                        borderRadius: '8px', color: '#fff', fontSize: '14px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[250px] flex items-center justify-center text-gray-500">
                  暂无游戏数据
                </div>
              )}
            </GlassCard>
          </motion.div>

          {/* Achievement Wall */}
          <motion.div variants={itemVariants}>
            <GlassCard>
              <h3 className="font-orbitron text-lg neon-text-gold mb-4">成就墙</h3>
              <div className="grid grid-cols-4 gap-3">
                {ACHIEVEMENT_DEFS.map((def) => {
                  const unlocked = achievementMap.get(def.type)?.unlocked ?? false;
                  return (
                    <motion.div
                      key={def.type}
                      whileHover={{ scale: 1.1 }}
                      className="flex flex-col items-center gap-1"
                    >
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl transition-all duration-300"
                        style={{
                          background: unlocked ? `${def.color}15` : '#1A1F2E',
                          border: unlocked ? `2px solid ${def.color}` : '2px solid #2A3040',
                          boxShadow: unlocked ? `0 0 12px ${def.color}40` : 'none',
                        }}
                      >
                        {unlocked ? def.icon : <Lock className="w-5 h-5 text-gray-600" />}
                      </div>
                      <span
                        className="text-xs text-center leading-tight"
                        style={{ color: unlocked ? def.color : '#4B5563' }}
                      >
                        {def.name}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Recent Records */}
        <motion.div variants={itemVariants}>
          <GlassCard>
            <h3 className="font-orbitron text-lg text-neon-cyan mb-4">最近记录</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 border-b border-cyber-border/50">
                    <th className="py-2 px-3 text-left">日期</th>
                    <th className="py-2 px-3 text-left">游戏</th>
                    <th className="py-2 px-3 text-left">语言</th>
                    <th className="py-2 px-3 text-left">WPM</th>
                    <th className="py-2 px-3 text-left">准确率</th>
                    <th className="py-2 px-3 text-left">得分</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRecords.map((r) => (
                    <tr key={r.id} className="glass-panel border-b border-cyber-border/30 hover:bg-cyber-surface/40 transition-colors">
                      <td className="py-2.5 px-3 text-gray-300">
                        {new Date(r.createdAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="mr-1">{GAME_ICONS[r.gameType]}</span>
                        {GAME_NAMES[r.gameType]}
                      </td>
                      <td className="py-2.5 px-3 text-gray-300">{LANGUAGE_NAMES[r.language]}</td>
                      <td className="py-2.5 px-3 text-neon-cyan font-orbitron">{r.wpm}</td>
                      <td className="py-2.5 px-3 text-neon-pink">{r.accuracy}%</td>
                      <td className="py-2.5 px-3 text-neon-gold font-orbitron">{r.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>
    </Layout>
  );
}
