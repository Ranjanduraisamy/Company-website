import { createContext, useContext, useEffect, useState } from 'react';

// Public values from the Supabase project settings. Never put the secret or service_role key here.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
export const authReady = Boolean(url && key);

let instance;
// Loaded on demand so the library does not weigh down the first page view.
const client = () => (instance ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(url, key)));

const Context = createContext(null);
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(authReady);

  useEffect(() => {
    if (!authReady) return undefined;
    let sub, gone = false;
    client().then((c) => {
      if (gone) return;
      sub = c.auth.onAuthStateChange((_event, session) => { setUser(session?.user ?? null); setLoading(false); }).data.subscription;
    }).catch(() => setLoading(false));
    return () => { gone = true; sub?.unsubscribe(); };
  }, []);

  const signOut = async () => { await (await client()).auth.signOut(); };
  return <Context.Provider value={{ user, loading, client, signOut }}>{children}</Context.Provider>;
}
