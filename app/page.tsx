'use client';

import { useState, useEffect } from 'react';
import { useMiniKit } from '@coinbase/onchainkit/minikit';
import { Video, AlertTriangle, Share2, BookOpen, Shield, Phone, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { Header } from '@/components/Header';
import { ActionBtn } from '@/components/ActionBtn';
import { StateGuideCard } from '@/components/StateGuideCard';
import { AlertModal } from '@/components/AlertModal';
import { ShareOptions } from '@/components/ShareOptions';
import { RightsScriptCard } from '@/components/RightsScriptCard';
import { RecordingInterface } from '@/components/RecordingInterface';
import { ContactManager } from '@/components/ContactManager';
import { GENERAL_RIGHTS, EMERGENCY_SCRIPTS } from '@/lib/constants';
import { StateSpecificRights, AlertContact, Script } from '@/lib/types';
import { detectUserState, vibrate } from '@/lib/utils';
import { useAppStore } from '@/lib/store';
import { fadeInUp, staggerChildren } from '@/lib/cn';

export default function HomePage() {
  const { setFrameReady } = useMiniKit();
  const {
    language,
    currentState,
    isRecording,
    activeTab,
    showAlertModal,
    showShareOptions,
    alertContacts,
    setLanguage,
    setCurrentState,
    setActiveTab,
    setShowAlertModal,
    setShowShareOptions,
    user,
    setUser
  } = useAppStore();
  
  const [alertVariant, setAlertVariant] = useState<'confirm' | 'sending'>('confirm');
  const [stateRights, setStateRights] = useState<StateSpecificRights | null>(null);
  const [loading, setLoading] = useState(true);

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
    initializeApp();
  }, [setFrameReady]);

  const initializeApp = async () => {
    try {
      // Initialize user if not exists
      if (!user) {
        const mockUser = {
          userId: 'demo-user-' + Date.now(),
          preferredLanguage: language,
          currentState: detectUserState(),
          alertContacts: [],
          notificationSettings: {
            alertsEnabled: true,
            legalUpdatesEnabled: true,
            recordingReminders: false
          }
        };
        setUser(mockUser);
        setCurrentState(mockUser.currentState);
      }

      // Fetch state-specific rights
      await fetchStateRights(currentState, language);
      
      setLoading(false);
    } catch (error) {
      console.error('Failed to initialize app:', error);
      toast.error('Failed to load app data');
      setLoading(false);
    }
  };

  const fetchStateRights = async (state: string, lang: 'en' | 'es') => {
    try {
      const response = await fetch(`/api/states?state=${encodeURIComponent(state)}&language=${lang}`);
      if (response.ok) {
        const data = await response.json();
        setStateRights(data);
      } else {
        // Use fallback data if API fails
        setStateRights(mockStateData);
      }
    } catch (error) {
      console.error('Failed to fetch state rights:', error);
      setStateRights(mockStateData);
    }
  };

  // Refetch rights when language or state changes
  useEffect(() => {
    if (!loading) {
      fetchStateRights(currentState, language);
    }
  }, [currentState, language, loading]);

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

  const handleConfirmAlert = async () => {
    if (!user || alertContacts.length === 0) {
      toast.error(language === 'en' ? 'No emergency contacts found' : 'No se encontraron contactos de emergencia');
      return;
    }

    setAlertVariant('sending');
    vibrate([200, 100, 200]);
    
    try {
      // Get current location
      const location = await getCurrentLocation();
      
      const response = await fetch('/api/alerts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.userId,
          location: {
            state: currentState,
            coordinates: location
          },
          message: language === 'en' 
            ? 'Emergency situation - immediate assistance may be needed'
            : 'Situación de emergencia - puede necesitar asistencia inmediata',
          contactIds: alertContacts.map(c => c.id)
        })
      });

      const result = await response.json();
      
      if (response.ok) {
        toast.success(
          language === 'en' 
            ? `Alert sent to ${result.alertsSent} contact(s)`
            : `Alerta enviada a ${result.alertsSent} contacto(s)`
        );
      } else {
        throw new Error(result.error || 'Failed to send alert');
      }
    } catch (error) {
      console.error('Failed to send alert:', error);
      toast.error(
        language === 'en' 
          ? 'Failed to send alert'
          : 'Error al enviar alerta'
      );
    } finally {
      setShowAlertModal(false);
      setAlertVariant('confirm');
    }
  };

  const getCurrentLocation = (): Promise<{ lat: number; lng: number } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => resolve(null),
        { timeout: 5000 }
      );
    });
  };

  const handleShare = () => {
    setShowShareOptions(true);
  };

  const shareContent = {
    title: 'KnowYourRights Card',
    text: `Your rights during police interactions:\n\n${GENERAL_RIGHTS[language].join('\n')}`,
    url: window.location.href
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

  if (loading) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
        <div className="floating-orb w-64 h-64 top-10 -right-32" />
        <div className="floating-orb w-48 h-48 top-1/2 -left-24" />
        <div className="floating-orb w-32 h-32 bottom-20 right-20" />
        
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <motion.div
            className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <p className="text-white/80">
            {language === 'en' ? 'Loading your rights...' : 'Cargando tus derechos...'}
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '12px',
          },
        }}
      />
      
      <div className="min-h-screen relative overflow-hidden">
        {/* Floating background orbs */}
        <div className="floating-orb w-64 h-64 top-10 -right-32" />
        <div className="floating-orb w-48 h-48 top-1/2 -left-24" />
        <div className="floating-orb w-32 h-32 bottom-20 right-20" />

        <motion.div 
          className="relative z-10 max-w-md mx-auto"
          initial="initial"
          animate="animate"
          variants={staggerChildren}
        >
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
          <AnimatePresence mode="wait">
            {activeTab === 'rights' && (
              <motion.div 
                key="rights"
                className="space-y-4"
                {...fadeInUp}
              >
                {stateRights && (
                  <StateGuideCard 
                    stateData={stateRights}
                    language={language}
                  />
                )}
                
                <motion.div 
                  className="glass-card p-4 space-y-3"
                  {...fadeInUp}
                >
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-blue-300" />
                    <h3 className="font-semibold text-white">
                      {language === 'en' ? 'Your Basic Rights' : 'Tus Derechos Básicos'}
                    </h3>
                  </div>
                  <ul className="space-y-2">
                    {GENERAL_RIGHTS[language].map((right, index) => (
                      <motion.li 
                        key={index} 
                        className="text-sm text-white/80 flex items-start gap-2"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                        {right}
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </motion.div>
            )}

            {activeTab === 'scripts' && (
              <motion.div 
                key="scripts"
                className="space-y-4"
                {...fadeInUp}
              >
                {stateRights?.scripts.map((script, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <RightsScriptCard 
                      script={script}
                      language={language}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}

            {activeTab === 'record' && (
              <motion.div 
                key="record"
                className="space-y-4"
                {...fadeInUp}
              >
                {/* Recording Interface */}
                <RecordingInterface 
                  language={language}
                  onRecordingComplete={(url) => {
                    toast.success(
                      language === 'en' 
                        ? 'Recording saved successfully'
                        : 'Grabación guardada exitosamente'
                    );
                  }}
                />

                {/* Quick Action Buttons */}
                <motion.div 
                  className="grid grid-cols-1 gap-4"
                  variants={staggerChildren}
                >
                  <motion.div {...fadeInUp}>
                    <ActionBtn
                      variant="alert"
                      icon={AlertTriangle}
                      label={t.alert}
                      onClick={handleAlert}
                    />
                  </motion.div>
                  
                  <motion.div {...fadeInUp}>
                    <ActionBtn
                      variant="share"
                      icon={Share2}
                      label={t.share}
                      onClick={handleShare}
                    />
                  </motion.div>
                </motion.div>

                {/* Contact Manager */}
                <ContactManager language={language} />
              </motion.div>
            )}
          </AnimatePresence>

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
        </motion.div>

        {/* Alert Modal */}
        <AlertModal
          variant={alertVariant}
          isOpen={showAlertModal}
          onClose={() => setShowAlertModal(false)}
          onConfirm={handleConfirmAlert}
          contacts={alertContacts}
          language={language}
        />
      </div>
    </>
  );
}
