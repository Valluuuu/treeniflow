import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import {
  normalizeUsername,
  usernameToAuthEmail,
  validatePassword,
  validateUsername,
} from '../logic/auth';
import { supabase } from './supabase';

export interface AuthResult {
  user: User | null;
  errorMessage: string | null;
}

function getClient() {
  if (!supabase) {
    throw new Error('Supabase-asetukset puuttuvat.');
  }
  return supabase;
}

function mapAuthErrorToFinnish(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Virheellinen käyttäjänimi tai salasana.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Tämä käyttäjänimi on jo varattu. Kokeile toista tai kirjaudu sisään.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Sähköpostivahvistus on vielä päällä Supabasessa. Poista "Confirm email" käytöstä Supabase-asetuksista.';
  }
  if (lower.includes('password should be at least')) {
    return 'Salasanan tulee olla vähintään 6 merkkiä pitkä.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Liian monta yritystä lyhyessä ajassa. Odota hetki ja yritä uudelleen.';
  }
  if (lower.includes('network') || lower.includes('failed to fetch')) {
    return 'Verkkovirhe. Tarkista internet-yhteys ja yritä uudelleen.';
  }
  return `Kirjautuminen epäonnistui: ${message}`;
}

export async function signUpWithUsername(
  rawUsername: string,
  password: string,
): Promise<AuthResult> {
  const usernameError = validateUsername(rawUsername);
  if (usernameError) {
    return { user: null, errorMessage: usernameError };
  }
  const passwordError = validatePassword(password);
  if (passwordError) {
    return { user: null, errorMessage: passwordError };
  }

  const client = getClient();
  const displayName = rawUsername.trim();
  const normalized = normalizeUsername(rawUsername);
  const email = usernameToAuthEmail(normalized);

  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
        username: normalized,
      },
    },
  });

  if (error) {
    return { user: null, errorMessage: mapAuthErrorToFinnish(error.message) };
  }

  if (data.user && !data.session) {
    return {
      user: null,
      errorMessage:
        'Tili luotiin, mutta Supabase vaatii sähköpostivahvistuksen. Poista "Confirm email" käytöstä Supabase Dashboard -> Authentication -> Providers -> Email.',
    };
  }

  return { user: data.user, errorMessage: null };
}

export async function signInWithUsername(
  rawUsername: string,
  password: string,
): Promise<AuthResult> {
  const usernameError = validateUsername(rawUsername);
  if (usernameError) {
    return { user: null, errorMessage: usernameError };
  }
  const passwordError = validatePassword(password);
  if (passwordError) {
    return { user: null, errorMessage: passwordError };
  }

  const client = getClient();
  const email = usernameToAuthEmail(rawUsername);

  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { user: null, errorMessage: mapAuthErrorToFinnish(error.message) };
  }

  return { user: data.user, errorMessage: null };
}

export async function signOut(): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error('Uloskirjautuminen epäonnistui.');
  }
}

export async function getCurrentSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) return null;
  return data.session;
}

export function onAuthStateChange(
  callback: (event: AuthChangeEvent, session: Session | null) => void,
): () => void {
  if (!supabase) return () => {};
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);
  return () => {
    subscription.unsubscribe();
  };
}
