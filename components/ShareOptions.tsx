'use client';

import { Share2, Copy, MessageCircle, Mail } from 'lucide-react';
import { shareContent } from '@/lib/utils';

interface ShareOptionsProps {
  variant: 'social' | 'direct';
  content: {
    title: string;
    text: string;
    url?: string;
  };
  language: 'en' | 'es';
  onClose: () => void;
}

export function ShareOptions({ variant, content, language, onClose }: ShareOptionsProps) {
  const texts = {
    en: {
      title: 'Share Rights Card',
      copy: 'Copy Link',
      message: 'Send Message',
      email: 'Send Email',
      share: 'Share',
      copied: 'Copied!'
    },
    es: {
      title: 'Compartir Tarjeta de Derechos',
      copy: 'Copiar Enlace',
      message: 'Enviar Mensaje',
      email: 'Enviar Email',
      share: 'Compartir',
      copied: '¡Copiado!'
    }
  };

  const t = texts[language];

  const handleShare = async (method: string) => {
    try {
      switch (method) {
        case 'native':
          await shareContent(content);
          break;
        case 'copy':
          await navigator.clipboard.writeText(`${content.title}\n\n${content.text}\n\n${content.url || ''}`);
          // Show toast notification
          break;
        case 'sms':
          window.open(`sms:?body=${encodeURIComponent(`${content.title}\n\n${content.text}\n\n${content.url || ''}`)}`);
          break;
        case 'email':
          window.open(`mailto:?subject=${encodeURIComponent(content.title)}&body=${encodeURIComponent(`${content.text}\n\n${content.url || ''}`)}`);
          break;
      }
      onClose();
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  return (
    <div className="glass-card p-4 space-y-3">
      <h4 className="font-medium text-white text-center">{t.title}</h4>
      
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => handleShare('native')}
          className="flex flex-col items-center gap-2 p-3 glass-card hover:bg-opacity-20 transition-all duration-200 rounded-lg"
        >
          <Share2 className="w-5 h-5 text-white" />
          <span className="text-xs text-white/80">{t.share}</span>
        </button>
        
        <button
          onClick={() => handleShare('copy')}
          className="flex flex-col items-center gap-2 p-3 glass-card hover:bg-opacity-20 transition-all duration-200 rounded-lg"
        >
          <Copy className="w-5 h-5 text-white" />
          <span className="text-xs text-white/80">{t.copy}</span>
        </button>
        
        <button
          onClick={() => handleShare('sms')}
          className="flex flex-col items-center gap-2 p-3 glass-card hover:bg-opacity-20 transition-all duration-200 rounded-lg"
        >
          <MessageCircle className="w-5 h-5 text-white" />
          <span className="text-xs text-white/80">{t.message}</span>
        </button>
        
        <button
          onClick={() => handleShare('email')}
          className="flex flex-col items-center gap-2 p-3 glass-card hover:bg-opacity-20 transition-all duration-200 rounded-lg"
        >
          <Mail className="w-5 h-5 text-white" />
          <span className="text-xs text-white/80">{t.email}</span>
        </button>
      </div>
    </div>
  );
}
