import { motion } from 'framer-motion';
import { LANGUAGE_NAMES, type Language } from '@/types';

interface LanguageSelectorProps {
  selected: Language;
  onChange: (lang: Language) => void;
}

const LANGUAGES: Language[] = ['zh', 'en', 'ja', 'ko'];

export default function LanguageSelector({ selected, onChange }: LanguageSelectorProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {LANGUAGES.map((lang) => {
        const isActive = selected === lang;
        return (
          <button
            key={lang}
            onClick={() => onChange(lang)}
            className="relative px-4 py-2 rounded-full text-sm font-medium transition-colors"
          >
            {isActive && (
              <motion.div
                layoutId="language-pill"
                className="absolute inset-0 rounded-full bg-neon-cyan/15 border border-neon-cyan/50 shadow-[0_0_12px_rgba(0,245,212,0.3)]"
                transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              />
            )}
            <span className={`relative z-10 ${isActive ? 'text-neon-cyan' : 'text-gray-400 hover:text-gray-200'}`}>
              {LANGUAGE_NAMES[lang]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
