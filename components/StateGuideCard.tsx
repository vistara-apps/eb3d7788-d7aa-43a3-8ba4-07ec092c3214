'use client';

import { MapPin, FileText, AlertTriangle } from 'lucide-react';
import { StateSpecificRights } from '@/lib/types';

interface StateGuideCardProps {
  variant?: 'default' | 'compact';
  stateData: StateSpecificRights;
  language: 'en' | 'es';
}

export function StateGuideCard({ 
  variant = 'default', 
  stateData, 
  language 
}: StateGuideCardProps) {
  const isCompact = variant === 'compact';

  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-500 bg-opacity-20 rounded-lg">
          <MapPin className="w-5 h-5 text-blue-300" />
        </div>
        <div>
          <h3 className="font-semibold text-white">{stateData.state}</h3>
          <p className="text-sm text-white/70">
            {language === 'en' ? 'State-Specific Rights' : 'Derechos Específicos del Estado'}
          </p>
        </div>
      </div>

      {!isCompact && (
        <>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-white/70" />
              <span className="text-sm font-medium text-white">
                {language === 'en' ? 'Your Rights' : 'Tus Derechos'}
              </span>
            </div>
            <ul className="space-y-2 ml-6">
              {stateData.rights.general.slice(0, 3).map((right, index) => (
                <li key={index} className="text-sm text-white/80 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                  {right}
                </li>
              ))}
            </ul>
          </div>

          {stateData.importantNotes.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-medium text-white">
                  {language === 'en' ? 'Important Notes' : 'Notas Importantes'}
                </span>
              </div>
              <div className="ml-6 text-sm text-white/80">
                {stateData.importantNotes[0]}
              </div>
            </div>
          )}
        </>
      )}

      <button className="w-full btn-secondary text-center">
        {language === 'en' ? 'View Full Guide' : 'Ver Guía Completa'}
      </button>
    </div>
  );
}
