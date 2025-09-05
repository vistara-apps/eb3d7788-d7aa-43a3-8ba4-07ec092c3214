export interface User {
  userId: string;
  preferredLanguage: 'en' | 'es';
  currentState: string;
  alertContacts: AlertContact[];
  notificationSettings: NotificationSettings;
}

export interface AlertContact {
  id: string;
  name: string;
  phone: string;
  email?: string;
}

export interface SavedCard {
  cardId: string;
  userId: string;
  content: CardContent;
  createdAt: Date;
  locationData: LocationData;
}

export interface CardContent {
  title: string;
  rights: string[];
  scripts: Script[];
  stateSpecific: string[];
  language: 'en' | 'es';
}

export interface Script {
  situation: string;
  whatToSay: string;
  whatNotToSay: string;
}

export interface InteractionLog {
  logId: string;
  userId: string;
  timestamp: Date;
  location: LocationData;
  recordingUrl?: string;
  alertSent: boolean;
  notes?: string;
}

export interface LocationData {
  state: string;
  city?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface NotificationSettings {
  alertsEnabled: boolean;
  legalUpdatesEnabled: boolean;
  recordingReminders: boolean;
}

export interface RightsData {
  general: string[];
  trafficStop: string[];
  homeSearch: string[];
  arrest: string[];
  questioning: string[];
}

export interface StateSpecificRights {
  state: string;
  rights: RightsData;
  scripts: Script[];
  importantNotes: string[];
}
