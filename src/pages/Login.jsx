import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Form from '../components/Form';
import { useTitle } from '../components/ui';
import { authReady, useAuth } from '../lib/auth';

const email = { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' };

export default function Login() {
  const [params, setParams] = useSearchParams();
  const signup = params.get('mode') === 'signup';
  const next = params.get('next') || '/contact#enquiry';
  // Only allow paths on this site.
  const safe = next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/contact';
  const { user, client } = useAuth();
  const navigate = useNavigate();
  useTitle(signup ? 'Create account' : 'Sign in');
  useEffect(() => { if (user) navigate(safe, { replace: true }); }, [user, safe, navigate]);

  const send = async (v) => {
    const c = await client();
    const credentials = { email: v.email.trim(), password: v.password };
    const { data, error } = signup
      ? await c.auth.signUp({ ...credentials, options: { data: { name: v.name.trim() }, emailRedirectTo: `${window.location.origin}${safe}` } })
      : await c.auth.signInWithPassword(credentials);
    if (error) throw new Error(error.message);
    return data.session ? 'Signed in.' : 'Check your email and open the confirmation link, then sign in here.';
  };

  const password = { name: 'password', label: 'Password', type: 'password', required: true, autoComplete: signup ? 'new-password' : 'current-password' };
  const fields = signup ? [{ name: 'name', label: 'Name', required: true, autoComplete: 'name' }, email, password] : [email, password];
  const toggle = () => setParams({ ...(signup ? {} : { mode: 'signup' }), next: safe }, { replace: true });

  return (
    <section className="pagehead" style={{ minHeight: '100svh' }}>
      <div className="wrap">
        <div className="auth">
          <h1>{signup ? 'Create account' : 'Sign in'}</h1>
          <p>An account is needed to request a quote.</p>
          <Form key={signup ? 'up' : 'in'} id="auth" fields={fields} send={authReady ? send : undefined}
            submitLabel={signup ? 'Create account' : 'Sign in'}
            notice={authReady ? undefined : 'Accounts are not connected yet, so you cannot sign in. Nothing you type here is sent or saved.'} />
          <p className="auth-switch">{signup ? 'Already have an account?' : 'New here?'}
            <button type="button" className="linklike" onClick={toggle}>{signup ? 'Sign in' : 'Create an account'}</button></p>
        </div>
      </div>
    </section>
  );
}
