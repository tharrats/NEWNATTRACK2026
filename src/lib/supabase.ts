import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Profile {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  is_default: boolean;
  icon: string;
  order_index: number;
  created_at: string;
}

export interface DailyLog {
  id: string;
  user_id: string;
  log_date: string;
  habit_id: string;
  completed: boolean;
  note: string;
  completed_at: string | null;
}

export interface Mood {
  id: string;
  user_id: string;
  log_date: string;
  mood_morning: string;
  mood_evening: string;
  created_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  expense_date: string;
  concept: string;
  amount: number;
  category: string;
  created_at: string;
}

export interface Todo {
  id: string;
  user_id: string;
  title: string;
  quadrant: string;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string;
  entry_date: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface WeightLog {
  id: string;
  user_id: string;
  log_date: string;
  weight_kg: number;
  created_at: string;
  updated_at: string;
}
