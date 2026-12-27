import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Form from '../components/Form';
import Signup from '../components/Signup';
import { useTitle } from '../components/ui';
import { auth, useAuth } from '../lib/auth';

const fields = [
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', required: true, autoComplete: 'current-password' },
];

export default function Login() {
  const [params, setParams] = useSearchParams();
  const mode = ['signup', 'reset'].includes(params.get('mode')) ? params.get('mode') : 'signin';
  const title = { signin: 'Sign in', signup: 'Create account', reset: 'Reset password' }[mode];
  const next = params.get('next') || '/contact#enquiry';
  // Only allow paths on this site.
  const safe = next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/contact';
  const { user, loading, refresh, signOut } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  useTitle(title);

  // Verifying the code already signs the person in, so wait for the password step before leaving.
  const midSignup = mode !== 'signin' && step !== 'email';
  useEffect(() => { if (user && !midSignup) navigate(safe, { replace: true }); }, [user, midSignup, safe, navigate]);

  const signIn = async (v) => {
    await auth((a) => a.signIn.email({ email: v.email.trim().toLowerCase(), password: v.password }), 'The email or password is wrong.');
    if (!(await refresh())) throw new Error('You could not be kept signed in. Allow cookies for this site and try again.');
    return 'Signed in.';
  };

  const go = (to) => { setStep('email'); setParams({ ...(to === 'signin' ? {} : { mode: to }), next: safe }, { replace: true }); };
  const link = (to, label) => <button type="button" className="linklike" onClick={() => go(to)}>{label}</button>;

  return (
    <section className="pagehead" style={{ minHeight: '100svh' }}>
      <div className="wrap">
        <div className="auth">
          <h1>{title}</h1>
          <p>{mode === 'reset' ? 'We will email you a code, then you choose a new password.' : 'An account is needed to request a quote.'}</p>
          {user && !midSignup && !loading && <p className="signed">Signed in as {user.email} <button type="button" className="linklike" onClick={signOut}>Sign out</button></p>}
          {mode === 'signin' ? (<>
            <Form key="signin" id="auth" fields={fields} send={signIn} submitLabel="Sign in" />
            <p className="auth-switch">{link('reset', 'Forgot password?')}</p>
            <p className="auth-switch">New here?{link('signup', 'Create an account')}</p>
          </>) : (<>
            <Signup key={mode} reset={mode === 'reset'} step={step} setStep={setStep} onDone={() => navigate(safe, { replace: true })} />
            <p className="auth-switch">{mode === 'reset' ? 'Remembered it?' : 'Already have an account?'}{link('signin', 'Sign in')}</p>
          </>)}
        </div>
      </div>
    </section>
  );
}
