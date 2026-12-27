import { createContext, useCallback, useContext, useEffect, useState } from 'react';

// Accounts run on Neon. Neither address is a secret: access is controlled by sign-in and by the database rules.
// Sign-in requests go through this site's own /neon-auth path (see api/neon-auth.js), so the session cookie is
// not a third-party cookie that browsers such as Safari would block.
const DATA_URL = import.meta.env.VITE_NEON_DATA_API_URL
  || 'https://ep-damp-recipe-bsbwgvrg.apirest.c-7.ap-southeast-1.aws.neon.tech/neondb/rest/v1';

let instance;
// Loaded on demand so the library does not weigh down the first page view.
const client = () => (instance ??= import('@neon/neon-js').then(({ createClient }) => createClient({
  auth: { url: `${window.location.origin}/neon-auth` },
  dataApi: { url: DATA_URL },
})));

// The library reports failures either by throwing or in `error`. Turn both into a message a person can act on.
export async function auth(call, fallback = 'That did not work. Check your connection and try again.') {
  let result;
  try { result = await call((await client()).auth); } catch (err) { result = { error: err }; }
  const e = result?.error;
  if (!e) return result?.data;
  const code = String(e.error?.code || e.body?.code || e.code || '').toUpperCase();
  const status = e.status || e.error?.status;
  let message = fallback;
  if (status === 429 || code.includes('TOO_MANY')) message = 'Too many attempts. Wait a minute, then send a new code or try again.';
  else if (code.includes('NOT_VERIFIED') || code.includes('NOT_CONFIRMED')) message = 'This email is not verified yet. Use “Forgot password?” to verify it.';
  else if (code.includes('ORIGIN')) message = 'Sign-in is not allowed from this web address.';
  // A short reference for unexpected failures, so a screenshot is enough to find the cause.
  if (status !== 400 && status !== 401 && status !== 429) message += ` (ref: ${[status, code || String(e.message || '').slice(0, 80)].filter(Boolean).join(' ')})`;
  throw Object.assign(new Error(message), { code, status });
}

const Context = createContext(null);
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await auth((a) => a.getSession());
      setUser(data?.user ?? null);
      return data?.user ?? null;
    } catch {
      setUser(null);
      return null;
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const signOut = async () => {
    try { await auth((a) => a.signOut()); } finally { await refresh(); }
  };
  return <Context.Provider value={{ user, loading, client, refresh, signOut }}>{children}</Context.Provider>;
}
