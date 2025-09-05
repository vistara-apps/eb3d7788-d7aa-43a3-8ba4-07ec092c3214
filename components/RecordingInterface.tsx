'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Video, Square, Pause, Play, Mic, MicOff } from 'lucide-react';
import { cn, fadeInUp, scaleIn } from '@/lib/cn';
import { useAppStore } from '@/lib/store';
import { vibrate } from '@/lib/utils';
import toast from 'react-hot-toast';

interface RecordingInterfaceProps {
  language: 'en' | 'es';
  onRecordingComplete?: (recordingUrl: string) => void;
}

export function RecordingInterface({ 
  language, 
  onRecordingComplete 
}: RecordingInterfaceProps) {
  const { 
    isRecording, 
    recordingStartTime, 
    setIsRecording, 
    setRecordingStartTime,
    addInteractionLog,
    currentState,
    user
  } = useAppStore();
  
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isVideoMode, setIsVideoMode] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout>();

  const texts = {
    en: {
      startRecording: 'Start Recording',
      stopRecording: 'Stop Recording',
      recording: 'Recording',
      audioOnly: 'Audio Only',
      videoMode: 'Video Mode',
      permissionDenied: 'Camera/microphone permission denied',
      recordingSaved: 'Recording saved successfully',
      recordingFailed: 'Recording failed',
      duration: 'Duration',
      tapToStop: 'Tap to stop recording'
    },
    es: {
      startRecording: 'Iniciar Grabación',
      stopRecording: 'Detener Grabación',
      recording: 'Grabando',
      audioOnly: 'Solo Audio',
      videoMode: 'Modo Video',
      permissionDenied: 'Permiso de cámara/micrófono denegado',
      recordingSaved: 'Grabación guardada exitosamente',
      recordingFailed: 'Grabación falló',
      duration: 'Duración',
      tapToStop: 'Toca para detener la grabación'
    }
  };

  const t = texts[language];

  useEffect(() => {
    checkPermissions();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isRecording && recordingStartTime) {
      intervalRef.current = setInterval(() => {
        const now = new Date();
        const duration = Math.floor((now.getTime() - recordingStartTime.getTime()) / 1000);
        setRecordingDuration(duration);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setRecordingDuration(0);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRecording, recordingStartTime]);

  const checkPermissions = async () => {
    try {
      const constraints = {
        video: isVideoMode,
        audio: true
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setHasPermission(true);
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      console.error('Permission denied:', error);
      setHasPermission(false);
      toast.error(t.permissionDenied);
    }
  };

  const startRecording = async () => {
    try {
      const constraints = {
        video: isVideoMode,
        audio: true
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunks, { 
          type: isVideoMode ? 'video/webm' : 'audio/webm' 
        });
        
        // Create a URL for the recording
        const recordingUrl = URL.createObjectURL(blob);
        
        // Save interaction log
        if (user) {
          const location = {
            state: currentState,
            coordinates: await getCurrentLocation()
          };

          addInteractionLog({
            logId: Date.now().toString(),
            userId: user.userId,
            timestamp: new Date(),
            location,
            recordingUrl,
            alertSent: false,
            notes: `${isVideoMode ? 'Video' : 'Audio'} recording - ${formatDuration(recordingDuration)}`
          });
        }

        onRecordingComplete?.(recordingUrl);
        toast.success(t.recordingSaved);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setRecordedChunks(chunks);
      setIsRecording(true);
      setRecordingStartTime(new Date());
      vibrate([100, 50, 100]);
      
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast.error(t.recordingFailed);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      setIsRecording(false);
      setRecordingStartTime(null);
      vibrate(200);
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

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (hasPermission === false) {
    return (
      <motion.div 
        className="glass-card p-6 text-center"
        {...fadeInUp}
      >
        <MicOff className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <p className="text-white/80 mb-4">{t.permissionDenied}</p>
        <button
          onClick={checkPermissions}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          {language === 'en' ? 'Try Again' : 'Intentar de Nuevo'}
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className="space-y-4"
      variants={staggerChildren}
      initial="initial"
      animate="animate"
    >
      {/* Recording Mode Toggle */}
      <motion.div 
        className="flex glass-card rounded-lg p-1"
        {...fadeInUp}
      >
        <button
          onClick={() => setIsVideoMode(true)}
          className={cn(
            "flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2",
            isVideoMode
              ? "bg-white bg-opacity-20 text-white"
              : "text-white/70 hover:text-white"
          )}
        >
          <Video className="w-4 h-4" />
          {t.videoMode}
        </button>
        <button
          onClick={() => setIsVideoMode(false)}
          className={cn(
            "flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2",
            !isVideoMode
              ? "bg-white bg-opacity-20 text-white"
              : "text-white/70 hover:text-white"
          )}
        >
          <Mic className="w-4 h-4" />
          {t.audioOnly}
        </button>
      </motion.div>

      {/* Recording Interface */}
      <motion.div 
        className="glass-card p-6 text-center"
        {...fadeInUp}
      >
        <AnimatePresence mode="wait">
          {isRecording ? (
            <motion.div
              key="recording"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="space-y-4"
            >
              {/* Recording Indicator */}
              <div className="flex items-center justify-center gap-3">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-4 h-4 bg-red-500 rounded-full"
                />
                <span className="text-white font-medium">{t.recording}</span>
              </div>

              {/* Duration */}
              <div className="text-3xl font-mono text-white">
                {formatDuration(recordingDuration)}
              </div>

              {/* Stop Button */}
              <motion.button
                onClick={stopRecording}
                className="w-20 h-20 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Square className="w-8 h-8 text-white" />
              </motion.button>

              <p className="text-white/60 text-sm">{t.tapToStop}</p>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="space-y-4"
            >
              {/* Start Button */}
              <motion.button
                onClick={startRecording}
                className="w-20 h-20 bg-blue-500 hover:bg-blue-600 rounded-full flex items-center justify-center transition-colors mx-auto"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={hasPermission === false}
              >
                {isVideoMode ? (
                  <Video className="w-8 h-8 text-white" />
                ) : (
                  <Mic className="w-8 h-8 text-white" />
                )}
              </motion.button>

              <p className="text-white font-medium">{t.startRecording}</p>
              <p className="text-white/60 text-sm">
                {isVideoMode ? 
                  (language === 'en' ? 'Video recording with audio' : 'Grabación de video con audio') :
                  (language === 'en' ? 'Audio recording only' : 'Solo grabación de audio')
                }
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Legal Notice */}
      <motion.div 
        className="glass-card p-4"
        {...fadeInUp}
      >
        <p className="text-white/70 text-xs text-center">
          {language === 'en' 
            ? `Recording police interactions is legal in ${currentState} in public spaces. Always inform officers you are recording when safe to do so.`
            : `Grabar interacciones policiales es legal en ${currentState} en espacios públicos. Siempre informa a los oficiales que estás grabando cuando sea seguro hacerlo.`
          }
        </p>
      </motion.div>
    </motion.div>
  );
}
