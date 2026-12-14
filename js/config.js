// Renseigne ici les informations de ton projet Supabase
// (Supabase > Project Settings > API). La clé "anon" est faite pour être publique :
// la sécurité est assurée par les règles d'accès (RLS) de schema.sql.
const SUPABASE_URL = 'https://VOTRE-PROJET.supabase.co';
const SUPABASE_ANON_KEY = 'VOTRE-CLE-ANON';

// Connexion par prénom + code : ne modifie ces deux valeurs qu'en recréant les comptes.
const EMAIL_SUFFIXE = '.seances@example.com';  // chris -> chris.seances@example.com
const PREFIXE_CODE = 'seances-';               // code 1 -> mot de passe seances-1
