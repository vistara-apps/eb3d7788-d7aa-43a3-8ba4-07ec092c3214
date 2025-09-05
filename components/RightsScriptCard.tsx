'use client';

import { MessageSquare, Volume2, Copy } from 'lucide-react';
import { Script } from '@/lib/types';
import { useState } from 'react';

interface RightsScriptCardProps {
  script: Script;
  language: 'en' | 'es';
}

export function RightsScriptCard({ script, language }: RightsScriptCardProps) {
  const [copied, setCopied] = useState(false);

  const texts = {
    en: {
      whatToSay: 'What to Say',
      whatNotToSay: 'What NOT to Say',
      copy: 'Copy Script',
      copied: 'Copied!',
      speak: 'Read Aloud'
    },
    es: {
      whatToSay: 'Qué Decir',
      whatNotToSay: 'Qué NO Decir',
      copy: 'Copiar Guión',
      copied: '¡Copiado!',
      speak: 'Leer en Voz Alta'
    }
  };

  const t = texts[language];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(script.whatToSay);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(script.whatToSay);
      utterance.lang = language === 'es' ? 'es-ES' : 'en-US';
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="glass-card p-4 space-y-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-green-500 bg-opacity-20 rounded-lg">
          <MessageSquare className="w-5 h-5 text-green-300" />
        </div>
        <h3 className="font-semibold text-white">{script.situation}</h3>
      </div>

      <div className="space-y-3">
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-green-300">{t.whatToSay}</h4>
          <div className="bg-green-500 bg-opacity-10 border border-green-500 border-opacity-20 rounded-lg p-3">
            <p className="text-sm text-white">{script.whatToSay}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-sm font-medium text-red-300">{t.whatNotToSay}</h4>
          <div className="bg-red-500 bg-opacity-10 border border-red-500 border-opacity-20 rounded-lg p-3">
            <p className="text-sm text-white/80">{script.whatNotToSay}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleCopy}
          className="flex-1 flex items-center justify-center gap-2 btn-secondary text-sm"
        >
          <Copy className="w-4 h-4" />
          {copied ? t.copied : t.copy}
        </button>
        <button
          onClick={handleSpeak}
          className="flex items-center justify-center gap-2 btn-secondary px-4 text-sm"
        >
          <Volume2 className="w-4 h-4" />
          {t.speak}
        </button>
      </div>
    </div>
  );
}
