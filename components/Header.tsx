'use client';

import { Shield, Globe, Settings2 } from 'lucide-react';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  currentLanguage: 'en' | 'es';
  onLanguageChange: (language: 'en' | 'es') => void;
}

export function Header({ currentLanguage, onLanguageChange }: HeaderProps) {
  return (
    <header className="flex items-center justify-between p-6 relative z-10">
      <div className="flex items-center gap-3">
        <div className="p-2 glass-card rounded-lg">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-white">KnowYourRights</h1>
          <p className="text-sm text-white/70">Card</p>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <LanguageSwitcher 
          currentLanguage={currentLanguage}
          onLanguageChange={onLanguageChange}
        />
        <button className="p-2 glass-card rounded-lg hover:bg-opacity-20 transition-all duration-200">
          <Settings2 className="w-5 h-5 text-white" />
        </button>
      </div>
    </header>
  );
}
