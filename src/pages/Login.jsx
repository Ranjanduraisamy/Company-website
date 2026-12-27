import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Form from '../components/Form';
import Signup from '../components/Signup';
import { useTitle } from '../components/ui';
import { authReady, useAuth } from '../lib/auth';

const fields = [
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', required: true, autoComplete: 'current-password' },
];

export default function Login() {
  const [params, setParams] = useSearchParams();
  const signup = params.get('mode') === 'signup';
  const next = params.get('next') || '/contact#enquiry';
  // Only allow paths on this site.
  const safe = next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/contact';
  const { user, client } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  useTitle(signup ? 'Create account' : 'Sign in');

  // Verifying the code already signs the person in, so wait for the password step before leaving.
  const midSignup = signup && step !== 'email';
  useEffect(() => { if (user && !midSignup) navigate(safe, { replace: true }); }, [user, midSignup, safe, navigate]);

  const signIn = async (v) => {
    const { error } = await (await client()).auth.signInWithPassword({ email: v.email.trim(), password: v.password });
    if (error) throw new Error(error.message);
    return 'Signed in.';
  };

  const toggle = () => { setStep('email'); setParams({ ...(signup ? {} : { mode: 'signup' }), next: safe }, { replace: true }); };

  return (
    <section className="pagehead" style={{ minHeight: '100svh' }}>
      <div className="wrap">
        <div className="auth">
          <h1>{signup ? 'Create account' : 'Sign in'}</h1>
          <p>An account is needed to request a quote.</p>
          {signup ? <Signup step={step} setStep={setStep} onDone={() => navigate(safe, { replace: true })} />
            : <Form id="auth" fields={fields} send={authReady ? signIn : undefined} submitLabel="Sign in"
                notice={authReady ? undefined : 'Accounts are not connected yet, so you cannot sign in. Nothing you type here is sent or saved.'} />}
          <p className="auth-switch">{signup ? 'Already have an account?' : 'New here?'}
            <button type="button" className="linklike" onClick={toggle}>{signup ? 'Sign in' : 'Create an account'}</button></p>
        </div>
      </div>
    </section>
  );
}
