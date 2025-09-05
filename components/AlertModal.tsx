'use client';

import { useState } from 'react';
import { X, AlertTriangle, Send, CheckCircle } from 'lucide-react';
import { AlertContact } from '@/lib/types';

interface AlertModalProps {
  variant: 'confirm' | 'sending';
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  contacts: AlertContact[];
  language: 'en' | 'es';
}

export function AlertModal({ 
  variant, 
  isOpen, 
  onClose, 
  onConfirm, 
  contacts, 
  language 
}: AlertModalProps) {
  if (!isOpen) return null;

  const texts = {
    en: {
      title: variant === 'confirm' ? 'Send Alert?' : 'Sending Alert...',
      message: variant === 'confirm' 
        ? 'This will send your location and status to your emergency contacts.'
        : 'Your alert is being sent to your contacts.',
      contacts: 'Contacts to notify:',
      confirm: 'Send Alert',
      cancel: 'Cancel',
      sending: 'Sending...',
      sent: 'Alert Sent Successfully'
    },
    es: {
      title: variant === 'confirm' ? '¿Enviar Alerta?' : 'Enviando Alerta...',
      message: variant === 'confirm'
        ? 'Esto enviará tu ubicación y estado a tus contactos de emergencia.'
        : 'Tu alerta está siendo enviada a tus contactos.',
      contacts: 'Contactos a notificar:',
      confirm: 'Enviar Alerta',
      cancel: 'Cancelar',
      sending: 'Enviando...',
      sent: 'Alerta Enviada Exitosamente'
    }
  };

  const t = texts[language];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="glass-card p-6 max-w-sm w-full space-y-4 shadow-modal">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {variant === 'confirm' ? (
              <AlertTriangle className="w-6 h-6 text-orange-400" />
            ) : (
              <Send className="w-6 h-6 text-blue-400" />
            )}
            <h3 className="font-semibold text-white">{t.title}</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-white hover:bg-opacity-10 rounded transition-colors duration-200"
          >
            <X className="w-5 h-5 text-white/70" />
          </button>
        </div>

        <p className="text-sm text-white/80">{t.message}</p>

        {variant === 'confirm' && contacts.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-white">{t.contacts}</p>
            <ul className="space-y-1">
              {contacts.map((contact) => (
                <li key={contact.id} className="text-sm text-white/70 flex items-center gap-2">
                  <CheckCircle className="w-3 h-3 text-green-400" />
                  {contact.name} ({contact.phone})
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          {variant === 'confirm' ? (
            <>
              <button 
                onClick={onClose}
                className="flex-1 btn-secondary"
              >
                {t.cancel}
              </button>
              <button 
                onClick={onConfirm}
                className="flex-1 btn-primary"
              >
                {t.confirm}
              </button>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center gap-2 py-3">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span className="text-white">{t.sending}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
