'use client';

import { useState, useEffect } from 'react';
import { useMiniKit } from '@coinbase/onchainkit/minikit';
import { Video, AlertTriangle, Share2, BookOpen, Shield, Phone } from 'lucide-react';
import { Header } from '@/components/Header';
import { ActionBtn } from '@/components/ActionBtn';
import { StateGuideCard } from '@/components/StateGuideCard';
import { AlertModal } from '@/components/AlertModal';
import { ShareOptions } from '@/components/ShareOptions';
import { RightsScriptCard } from '@/components/RightsScriptCard';
import { GENERAL_RIGHTS, EMERGENCY_SCRIPTS } from '@/lib/constants';
import { StateSpecificRights, AlertContact, Script } from '@/lib/types';
import { detectUserState, vibrate } from '@/lib/utils';

export default function HomePage() {
  const { setFrameReady } = useMiniKit();
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [currentState, setCurrentState] = useState('California');
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertVariant, setAlertVariant] = useState<'confirm' | 'sending'>('confirm');
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [activeTab, setActiveTab] = useState<'rights' | 'scripts' | 'record'>('rights');

  // Mock data - in real app, this would come from API/database
  const mockContacts: AlertContact[] = [
    { id: '1', name: 'Emergency Contact', phone: '+1-555-0123' },
    { id: '2', name: 'Legal Aid', phone: '+1-555-0456' }
  ];

  const mockStateData: StateSpecificRights = {
    state: currentState,
    rights: {
      general: GENERAL_RIGHTS[language],
      trafficStop: [
        language === 'en' ? 'You must provide license, registration, and insurance' : 'Debes proporcionar licencia, registro y seguro',
        language === 'en' ? 'You can refuse field sobriety tests' : 'Puedes rechazar pruebas de sobriedad en el campo'
      ],
      homeSearch: [
        language === 'en' ? 'Police need a warrant to search your home' : 'La policía necesita una orden para registrar tu casa',
        language === 'en' ? 'You can refuse entry without a warrant' : 'Puedes rechazar la entrada sin una orden'
      ],
      arrest: [
        language === 'en' ? 'You have the right to remain silent' : 'Tienes derecho a permanecer en silencio',
        language === 'en' ? 'You have the right to an attorney' : 'Tienes derecho a un abogado'
      ],
      questioning: [
        language === 'en' ? 'You can ask if you are free to leave' : 'Puedes preguntar si puedes irte',
        language === 'en' ? 'You can refuse to answer questions' : 'Puedes negarte a responder preguntas'
      ]
    },
    scripts: [
      {
        situation: language === 'en' ? 'Traffic Stop' : 'Parada de Tráfico',
        whatToSay: EMERGENCY_SCRIPTS[language].remainSilent,
        whatNotToSay: language === 'en' ? 'Do not admit guilt or provide unnecessary information' : 'No admitas culpa ni proporciones información innecesaria'
      },
      {
        situation: language === 'en' ? 'Home Search' : 'Registro Domiciliario',
        whatToSay: EMERGENCY_SCRIPTS[language].refuseSearch,
        whatNotToSay: language === 'en' ? 'Do not consent to searches without a warrant' : 'No consientas registros sin una orden'
      }
    ],
    importantNotes: [
      language === 'en' 
        ? 'California has specific laws about recording police interactions - it is legal in public spaces'
        : 'California tiene leyes específicas sobre grabar interacciones policiales - es legal en espacios públicos'
    ]
  };

  useEffect(() => {
    setFrameReady();
    setCurrentState(detectUserState());
  }, [setFrameReady]);

  const handleRecord = () => {
    if (!isRecording) {
      setIsRecording(true);
      vibrate([100, 50, 100]);
      // In real app, start actual recording
      console.log('Starting recording...');
    } else {
      setIsRecording(false);
      vibrate(200);
      // In real app, stop recording and save
      console.log('Stopping recording...');
    }
  };

  const handleAlert = () => {
    setAlertVariant('confirm');
    setShowAlertModal(true);
  };

  const handleConfirmAlert = () => {
    setAlertVariant('sending');
    vibrate([200, 100, 200]);
    
    // Simulate sending alert
    setTimeout(() => {
      setShowAlertModal(false);
      setAlertVariant('confirm');
      // Show success notification
    }, 2000);
  };

  const handleShare = () => {
    setShowShareOptions(true);
  };

  const shareContent = {
    title: 'KnowYourRights Card',
    text: `Your rights during police interactions:\n\n${GENERAL_RIGHTS[language].join('\n')}`,
    url: typeof window !== 'undefined' ? window.location.href : ''
  };

  const texts = {
    en: {
      tagline: 'Your pocket guide to rights during police interactions.',
      knowRights: 'Know Your Rights',
      record: 'Record',
      alert: 'Alert Contacts',
      share: 'Share Card',
      recording: 'Recording...',
      stopRecord: 'Stop Recording',
      tabs: {
        rights: 'Rights',
        scripts: 'Scripts', 
        record: 'Record'
      }
    },
    es: {
      tagline: 'Tu guía de bolsillo para los derechos durante interacciones policiales.',
      knowRights: 'Conoce Tus Derechos',
      record: 'Grabar',
      alert: 'Alertar Contactos',
      share: 'Compartir Tarjeta',
      recording: 'Grabando...',
      stopRecord: 'Detener Grabación',
      tabs: {
        rights: 'Derechos',
        scripts: 'Guiones',
        record: 'Grabar'
      }
    }
  };

  const t = texts[language];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Floating background orbs */}
      <div className="floating-orb w-64 h-64 top-10 -right-32" />
      <div className="floating-orb w-48 h-48 top-1/2 -left-24" />
      <div className="floating-orb w-32 h-32 bottom-20 right-20" />

      <div className="relative z-10 max-w-md mx-auto">
        <Header 
          currentLanguage={language}
          onLanguageChange={setLanguage}
        />

        <main className="px-6 pb-6 space-y-6">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold text-white">
              KnowYourRights Card
            </h2>
            <p className="text-white/80 text-lg leading-relaxed">
              {t.tagline}
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex glass-card rounded-lg p-1">
            {(['rights', 'scripts', 'record'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 ${
                  activeTab === tab
                    ? 'bg-white bg-opacity-20 text-white'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {t.tabs[tab]}
              </button>
            ))}
          </div>

          {/* Content based on active tab */}
          {activeTab === 'rights' && (
            <div className="space-y-4">
              <StateGuideCard 
                stateData={mockStateData}
                language={language}
              />
              
              <div className="glass-card p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-blue-300" />
                  <h3 className="font-semibold text-white">
                    {language === 'en' ? 'Your Basic Rights' : 'Tus Derechos Básicos'}
                  </h3>
                </div>
                <ul className="space-y-2">
                  {GENERAL_RIGHTS[language].map((right, index) => (
                    <li key={index} className="text-sm text-white/80 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                      {right}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'scripts' && (
            <div className="space-y-4">
              {mockStateData.scripts.map((script, index) => (
                <RightsScriptCard 
                  key={index}
                  script={script}
                  language={language}
                />
              ))}
            </div>
          )}

          {activeTab === 'record' && (
            <div className="space-y-4">
              {/* Quick Action Buttons */}
              <div className="grid grid-cols-1 gap-4">
                <ActionBtn
                  variant="record"
                  icon={Video}
                  label={isRecording ? t.stopRecord : t.record}
                  description={isRecording ? t.recording : undefined}
                  onClick={handleRecord}
                />
                
                <ActionBtn
                  variant="alert"
                  icon={AlertTriangle}
                  label={t.alert}
                  onClick={handleAlert}
                />
                
                <ActionBtn
                  variant="share"
                  icon={Share2}
                  label={t.share}
                  onClick={handleShare}
                />
              </div>

              {/* Emergency Contacts */}
              <div className="glass-card p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-green-300" />
                  <h3 className="font-semibold text-white">
                    {language === 'en' ? 'Emergency Contacts' : 'Contactos de Emergencia'}
                  </h3>
                </div>
                <div className="space-y-2">
                  {mockContacts.map((contact) => (
                    <div key={contact.id} className="flex items-center justify-between">
                      <span className="text-sm text-white/80">{contact.name}</span>
                      <span className="text-sm text-white/60">{contact.phone}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Share Options */}
          {showShareOptions && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center p-4 z-50">
              <div className="w-full max-w-md">
                <ShareOptions
                  variant="social"
                  content={shareContent}
                  language={language}
                  onClose={() => setShowShareOptions(false)}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Alert Modal */}
      <AlertModal
        variant={alertVariant}
        isOpen={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        onConfirm={handleConfirmAlert}
        contacts={mockContacts}
        language={language}
      />
    </div>
  );
}
