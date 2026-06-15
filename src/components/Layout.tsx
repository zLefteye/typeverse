import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import ParticleBg from './ParticleBg';

interface LayoutProps {
  children: React.ReactNode;
}

const NAV_LINKS = [
  { path: '/', label: '首页' },
  { path: '/lobby', label: '游戏大厅' },
  { path: '/stats', label: '统计中心' },
  { path: '/profile', label: '个人中心' },
];

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-cyber-bg text-white font-noto">
      <ParticleBg />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-panel rounded-none border-t-0 border-x-0">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="font-orbitron text-xl font-bold text-neon-cyan neon-text-cyan">
            TypeVerse
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className="relative py-1 text-sm font-medium transition-colors hover:text-neon-cyan"
                >
                  <span className={isActive ? 'text-neon-cyan' : 'text-gray-400'}>
                    {link.label}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="nav-underline"
                      className="absolute -bottom-1 left-0 right-0 h-0.5 bg-neon-cyan rounded-full shadow-[0_0_8px_rgba(0,245,212,0.6)]"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden text-gray-400 hover:text-neon-cyan transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden border-t border-cyber-border/50"
            >
              <div className="px-4 py-3 flex flex-col gap-3">
                {NAV_LINKS.map((link) => {
                  const isActive = location.pathname === link.path;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMobileOpen(false)}
                      className={`py-2 text-sm font-medium transition-colors ${
                        isActive ? 'text-neon-cyan' : 'text-gray-400 hover:text-neon-cyan'
                      }`}
                    >
                      {link.label}
                      {isActive && (
                        <span className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-neon-cyan shadow-[0_0_6px_rgba(0,245,212,0.8)]" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Content */}
      <main className="relative z-10 pt-16">
        {children}
      </main>
    </div>
  );
}
