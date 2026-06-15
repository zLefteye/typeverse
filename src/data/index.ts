import { zhCorpus } from './zh';
import { enCorpus } from './en';
import { jaCorpus } from './ja';
import { koCorpus } from './ko';
import { CorpusEntry, Language, Difficulty } from '@/types';

export const allCorpus: CorpusEntry[] = [
  ...zhCorpus,
  ...enCorpus,
  ...jaCorpus,
  ...koCorpus,
];

export function getCorpus(language: Language, difficulty?: Difficulty): CorpusEntry[] {
  return allCorpus.filter(
    (entry) => entry.language === language && (!difficulty || entry.difficulty === difficulty)
  );
}

export function getRandomEntries(language: Language, difficulty: Difficulty, count: number): CorpusEntry[] {
  const pool = getCorpus(language, difficulty);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}
