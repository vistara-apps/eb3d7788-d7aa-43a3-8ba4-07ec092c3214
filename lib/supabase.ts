import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          user_id: string;
          preferred_language: 'en' | 'es';
          current_state: string;
          notification_settings: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          preferred_language?: 'en' | 'es';
          current_state?: string;
          notification_settings?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          preferred_language?: 'en' | 'es';
          current_state?: string;
          notification_settings?: any;
          updated_at?: string;
        };
      };
      alert_contacts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          phone: string;
          email: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          phone: string;
          email?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          phone?: string;
          email?: string | null;
        };
      };
      saved_cards: {
        Row: {
          id: string;
          user_id: string;
          content: any;
          location_data: any;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          content: any;
          location_data: any;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          content?: any;
          location_data?: any;
        };
      };
      interaction_logs: {
        Row: {
          id: string;
          user_id: string;
          timestamp: string;
          location: any;
          recording_url: string | null;
          alert_sent: boolean;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          timestamp?: string;
          location: any;
          recording_url?: string | null;
          alert_sent?: boolean;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          timestamp?: string;
          location?: any;
          recording_url?: string | null;
          alert_sent?: boolean;
          notes?: string | null;
        };
      };
    };
  };
}
