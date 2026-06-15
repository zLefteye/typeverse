import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Zap, Target, Gamepad2 } from 'lucide-react';
import Layout from '@/components/Layout';
import GlassCard from '@/components/GlassCard';
import NeonButton from '@/components/NeonButton';
import LanguageSelector from '@/components/LanguageSelector';
import { useUserStore, useStatsStore } from '@/stores';
import type { Language } from '@/types';
import { LANGUAGE_NAMES, GAME_NAMES, GAME_ICONS } from '@/types';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function expForLevel(level: number): number {
  return level * level * 100;
}

export default function Profile() {
  const { user, isLoggedIn, login, logout, updateLanguage } = useUserStore();
  const { records, getBestWpm, getAverageAccuracy } = useStatsStore();
  const [username, setUsername] = useState('');

  const bestWpm = getBestWpm();
  const avgAccuracy = getAverageAccuracy();

  const recentRecords = useMemo(() => {
    return [...records]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [records]);

  const expProgress = useMemo(() => {
    if (!user) return 0;
    const currentLevelExp = expForLevel(user.level);
    const nextLevelExp = expForLevel(user.level + 1);
    const progress = ((user.experience - currentLevelExp) / (nextLevelExp - currentLevelExp)) * 100;
    return Math.min(Math.max(progress, 0), 100);
  }, [user]);

  const handleLogin = () => {
    if (username.trim()) {
      login(username.trim());
      setUsername('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin();
  };

  // Not logged in
  if (!isLoggedIn || !user) {
    return (
      <Layout>
        <motion.div
          className="min-h-[80vh] flex flex-col items-center justify-center gap-6 px-4"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1
            variants={itemVariants}
            className="font-orbitron text-3xl md:text-4xl font-bold neon-text-cyan"
          >
            个人中心
          </motion.h1>
          <motion.div variants={itemVariants} className="w-full max-w-sm">
            <GlassCard className="flex flex-col gap-4">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入用户名"
                className="game-input w-full"
                maxLength={20}
              />
              <NeonButton variant="cyan" size="lg" onClick={handleLogin} disabled={!username.trim()} className="w-full">
                登录
              </NeonButton>
              <p className="text-center text-gray-400 text-sm">登录后可保存进度和统计</p>
            </GlassCard>
          </motion.div>
        </motion.div>
      </Layout>
    );
  }

  // Logged in
  return (
    <Layout>
      <motion.div
        className="max-w-4xl mx-auto px-4 py-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h1
          variants={itemVariants}
          className="font-orbitron text-3xl md:text-4xl font-bold neon-text-cyan mb-8"
        >
          个人中心
        </motion.h1>

        {/* User Info Card */}
        <motion.div variants={itemVariants} className="mb-6">
          <GlassCard neonBorder="cyan">
            <div className="flex items-center gap-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="w-20 h-20 rounded-2xl bg-cyber-surface border-2 border-neon-cyan/40 flex items-center justify-center text-4xl shadow-[0_0_15px_rgba(0,245,212,0.2)]"
              >
                🎮
              </motion.div>
              <div className="flex-1 min-w-0">
                <h2 className="font-orbitron text-xl font-bold text-white truncate">{user.username}</h2>
                <div className="mt-2">
                  <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                    <span className="text-neon-cyan font-orbitron">Lv.{user.level}</span>
                    <span className="text-gray-600">|</span>
                    <span>{user.experience} EXP</span>
                  </div>
                  <div className="w-full h-2 bg-cyber-surface rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${expProgress}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      className="h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-purple"
                    />
                  </div>
                </div>
                <div className="mt-2 text-sm text-gray-400">
                  偏好语言：<span className="text-neon-cyan">{LANGUAGE_NAMES[user.preferredLanguage]}</span>
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>

        {/* Quick Stats */}
        <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4 mb-6">
          <GlassCard className="text-center">
            <Gamepad2 className="w-5 h-5 text-neon-cyan mx-auto mb-1" />
            <div className="text-xl font-bold font-orbitron text-neon-cyan">{records.length}</div>
            <div className="text-xs text-gray-400">总局数</div>
          </GlassCard>
          <GlassCard className="text-center">
            <Zap className="w-5 h-5 text-neon-gold mx-auto mb-1" />
            <div className="text-xl font-bold font-orbitron text-neon-gold">{bestWpm}</div>
            <div className="text-xs text-gray-400">最佳WPM</div>
          </GlassCard>
          <GlassCard className="text-center">
            <Target className="w-5 h-5 text-neon-pink mx-auto mb-1" />
            <div className="text-xl font-bold font-orbitron text-neon-pink">{avgAccuracy}%</div>
            <div className="text-xs text-gray-400">平均准确率</div>
          </GlassCard>
        </motion.div>

        {/* Language Preference */}
        <motion.div variants={itemVariants} className="mb-6">
          <GlassCard>
            <h3 className="font-orbitron text-base text-gray-300 mb-3">语言偏好</h3>
            <LanguageSelector
              selected={user.preferredLanguage}
              onChange={(lang: Language) => updateLanguage(lang)}
            />
          </GlassCard>
        </motion.div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants} className="mb-6">
          <GlassCard>
            <h3 className="font-orbitron text-base text-gray-300 mb-3">最近活动</h3>
            {recentRecords.length > 0 ? (
              <div className="flex flex-col gap-2">
                {recentRecords.map((r) => (
                  <div
                    key={r.id}
                    className="glass-panel flex items-center justify-between px-4 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span>{GAME_ICONS[r.gameType]}</span>
                      <span className="text-gray-300">{GAME_NAMES[r.gameType]}</span>
                      <span className="text-gray-500 text-xs">{LANGUAGE_NAMES[r.language]}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-neon-cyan font-orbitron text-xs">{r.wpm} WPM</span>
                      <span className="text-neon-pink text-xs">{r.accuracy}%</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center py-4">暂无游戏记录</p>
            )}
          </GlassCard>
        </motion.div>

        {/* Logout */}
        <motion.div variants={itemVariants} className="flex justify-center">
          <NeonButton variant="pink" onClick={logout}>
            <LogOut className="w-4 h-4 mr-2 inline" />
            退出登录
          </NeonButton>
        </motion.div>
      </motion.div>
    </Layout>
  );
}
