// Configuração pública do cliente. A publishable key pode estar no frontend.
// NUNCA colocar aqui a secret key / service_role key.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "COLOCAR_PROJECT_URL";
const SUPABASE_PUBLISHABLE_KEY = "COLOCAR_SB_PUBLISHABLE_KEY";

export const supabaseConfigured =
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_PUBLISHABLE_KEY.startsWith("sb_publishable_");

export const supabase = supabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  : null;
