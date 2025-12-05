import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface CaneHealthReport {
  id: string;
  user_id: string;
  brix: number;
  pol: number;
  purity: number;
  moisture: number;
  overall_health: string;
  created_at: string;
  is_current: boolean;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
}
