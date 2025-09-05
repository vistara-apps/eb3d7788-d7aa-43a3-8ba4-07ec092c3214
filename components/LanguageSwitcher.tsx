'use client';

import { Globe } from 'lucide-react';
import { LANGUAGES } from '@/lib/constants';

interface LanguageSwitcherProps {
  currentLanguage: 'en' | 'es';
  onLanguageChange: (language: 'en' | 'es') => void;
}

export function LanguageSwitcher({ currentLanguage, onLanguageChange }: LanguageSwitcherProps) {
  return (
    <div className="relative">
      <button 
        className="flex items-center gap-2 glass-card px-3 py-2 rounded-lg hover:bg-opacity-20 transition-all duration-200"
        onClick={() => onLanguageChange(currentLanguage === 'en' ? 'es' : 'en')}
      >
        <Globe className="w-4 h-4 text-white" />
        <span className="text-sm font-medium text-white">
          {LANGUAGES[currentLanguage]}
        </span>
      </button>
    </div>
  );
}
