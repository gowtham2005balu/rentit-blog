// src/utils/supabaseClient.js
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export let supabase = null;
export let initError = null;

try {
  if (!supabaseUrl) throw new Error("VITE_SUPABASE_URL is missing");
  if (!supabaseAnonKey) throw new Error("VITE_SUPABASE_ANON_KEY is missing");

  supabase = createClient(supabaseUrl, supabaseAnonKey);
} catch (err) {
  console.error("Supabase Initialization Error:", err);
  initError = err.message;
}