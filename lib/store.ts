import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, AlertContact, SavedCard, InteractionLog, LocationData } from './types';

interface AppState {
  // User state
  user: User | null;
  isAuthenticated: boolean;
  
  // App state
  language: 'en' | 'es';
  currentState: string;
  isRecording: boolean;
  recordingStartTime: Date | null;
  
  // Data
  alertContacts: AlertContact[];
  savedCards: SavedCard[];
  interactionLogs: InteractionLog[];
  
  // UI state
  showAlertModal: boolean;
  showShareOptions: boolean;
  activeTab: 'rights' | 'scripts' | 'record';
  
  // Actions
  setUser: (user: User | null) => void;
  setLanguage: (language: 'en' | 'es') => void;
  setCurrentState: (state: string) => void;
  setIsRecording: (recording: boolean) => void;
  setRecordingStartTime: (time: Date | null) => void;
  
  // Data actions
  addAlertContact: (contact: AlertContact) => void;
  removeAlertContact: (contactId: string) => void;
  updateAlertContact: (contactId: string, updates: Partial<AlertContact>) => void;
  
  addSavedCard: (card: SavedCard) => void;
  removeSavedCard: (cardId: string) => void;
  
  addInteractionLog: (log: InteractionLog) => void;
  
  // UI actions
  setShowAlertModal: (show: boolean) => void;
  setShowShareOptions: (show: boolean) => void;
  setActiveTab: (tab: 'rights' | 'scripts' | 'record') => void;
  
  // Reset
  reset: () => void;
}

const initialState = {
  user: null,
  isAuthenticated: false,
  language: 'en' as const,
  currentState: 'California',
  isRecording: false,
  recordingStartTime: null,
  alertContacts: [],
  savedCards: [],
  interactionLogs: [],
  showAlertModal: false,
  showShareOptions: false,
  activeTab: 'rights' as const,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      // User actions
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setLanguage: (language) => set({ language }),
      setCurrentState: (currentState) => set({ currentState }),
      setIsRecording: (isRecording) => set({ isRecording }),
      setRecordingStartTime: (recordingStartTime) => set({ recordingStartTime }),
      
      // Data actions
      addAlertContact: (contact) => 
        set((state) => ({ 
          alertContacts: [...state.alertContacts, contact] 
        })),
      
      removeAlertContact: (contactId) =>
        set((state) => ({
          alertContacts: state.alertContacts.filter(c => c.id !== contactId)
        })),
      
      updateAlertContact: (contactId, updates) =>
        set((state) => ({
          alertContacts: state.alertContacts.map(c => 
            c.id === contactId ? { ...c, ...updates } : c
          )
        })),
      
      addSavedCard: (card) =>
        set((state) => ({
          savedCards: [...state.savedCards, card]
        })),
      
      removeSavedCard: (cardId) =>
        set((state) => ({
          savedCards: state.savedCards.filter(c => c.cardId !== cardId)
        })),
      
      addInteractionLog: (log) =>
        set((state) => ({
          interactionLogs: [...state.interactionLogs, log]
        })),
      
      // UI actions
      setShowAlertModal: (showAlertModal) => set({ showAlertModal }),
      setShowShareOptions: (showShareOptions) => set({ showShareOptions }),
      setActiveTab: (activeTab) => set({ activeTab }),
      
      // Reset
      reset: () => set(initialState),
    }),
    {
      name: 'knowyourrights-storage',
      partialize: (state) => ({
        language: state.language,
        currentState: state.currentState,
        alertContacts: state.alertContacts,
        savedCards: state.savedCards,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Selectors for better performance
export const useUser = () => useAppStore((state) => state.user);
export const useLanguage = () => useAppStore((state) => state.language);
export const useCurrentState = () => useAppStore((state) => state.currentState);
export const useIsRecording = () => useAppStore((state) => state.isRecording);
export const useAlertContacts = () => useAppStore((state) => state.alertContacts);
export const useSavedCards = () => useAppStore((state) => state.savedCards);
export const useInteractionLogs = () => useAppStore((state) => state.interactionLogs);
