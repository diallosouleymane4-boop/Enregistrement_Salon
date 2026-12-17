// Connexion à Supabase (clé publique "publishable" : sans danger dans le code, la sécurité vient des règles RLS).
// Ne JAMAIS mettre ici une clé "secret" ou "service_role".
const SUPABASE_URL = 'https://pblhgknwwyfjuxipnnuo.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Oo86iCeFfmKnO9USFnjRHQ_aqK1eXLA';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
