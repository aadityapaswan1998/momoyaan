import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

let configurationError = '';
let client = null;

if (!supabaseUrl || !supabaseAnonKey) {
  configurationError = 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable live ordering and admin access.';
} else {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey);
  } catch (error) {
    configurationError = `Supabase configuration is invalid: ${error.message}`;
  }
}

export const supabaseConfigurationError = configurationError;
export const supabase = client;
