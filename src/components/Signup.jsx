import { useState } from 'react';
import Form from './Form';
import { authReady, useAuth } from '../lib/auth';

const levels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

// 0: under 8 characters. 1 to 4: more kinds of character and more length score higher.
export function strength(p) {
  if (p.length < 8) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(p)).length;
  if (/^(.)\1+$/.test(p) || /password|12345678|qwerty/i.test(p)) return 1;
  return Math.min(4, Math.max(1, kinds - 1 + (p.length >= 12 ? 1 : 0)));
}

const Meter = (value) => {
  const score = strength(value);
  return (
    <div className="meter" data-score={score}>
      <div aria-hidden="true">{[1, 2, 3, 4].map((n) => <i key={n} className={value && n <= score ? 'on' : ''} />)}</div>
      <span aria-live="polite">{value ? `Strength: ${levels[score]}` : 'Use at least 8 characters, mixing capitals, numbers and symbols.'}</span>
    </div>
  );
};

const emailField = { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email', wide: true };
const codeField = {
  name: 'code', label: 'Verification code', required: true, autoComplete: 'one-time-code', inputMode: 'numeric', maxLength: 10, wide: true,
  check: (v) => (/^\d{6,10}$/.test(v.trim()) ? '' : 'Enter the digits from the email.'),
};
const passwordFields = [
  {
    name: 'password', label: 'New password', type: 'password', required: true, autoComplete: 'new-password', below: Meter,
    check: (v) => (strength(v) >= 2 ? '' : 'Choose a stronger password: 8 or more characters, with a mix of kinds.'),
  },
  {
    name: 'confirm', label: 'Confirm password', type: 'password', required: true, autoComplete: 'new-password',
    check: (v, all) => (v === all.password ? '' : 'The two passwords do not match.'),
  },
];

export default function Signup({ step, setStep, onDone }) {
  const { client } = useAuth();
  const [email, setEmail] = useState('');
  const preview = authReady ? undefined : 'Preview of the sign-up steps. Accounts are not connected yet: no code is emailed, no account is created and nothing you type is sent or saved.';

  const requestCode = async (address) => {
    if (!authReady) return;
    const { error } = await (await client()).auth.signInWithOtp({ email: address, options: { shouldCreateUser: true } });
    if (error) throw new Error(error.message);
  };

  const sendCode = async (v) => {
    const address = v.email.trim();
    await requestCode(address);
    setEmail(address);
    setStep('code');
  };

  const verify = async (v) => {
    if (authReady) {
      const { error } = await (await client()).auth.verifyOtp({ email, token: v.code.trim(), type: 'email' });
      if (error) throw new Error('That code is wrong or has expired. Check it, or send a new one.');
    }
    setStep('password');
  };

  const create = async (v) => {
    if (!authReady) return 'Preview finished. No account was created and you are not signed in.';
    const { error } = await (await client()).auth.updateUser({ password: v.password });
    if (error) throw new Error(error.message);
    onDone();
    return 'Account created. You are signed in.';
  };

  const [resent, setResent] = useState('');
  const resend = async () => {
    try { await requestCode(email); setResent(authReady ? 'A new code is on its way.' : 'Preview: no code is sent.'); }
    catch (err) { setResent(err.message); }
  };

  const number = { email: 1, code: 2, password: 3 }[step];
  return (<>
    <p className="step-count">Step {number} of 3: {['your email', 'verify your email', 'create a password'][number - 1]}</p>
    {step === 'email' && <Form key="email" id="auth" fields={[emailField]} initial={{ email }} send={sendCode} notice={preview} submitLabel="Send verification code" />}
    {step === 'code' && (<>
      <p className="sent-to">{authReady ? 'We sent a code to ' : 'In the live version, a code goes to '}<strong>{email}</strong>.</p>
      <Form key="code" id="auth" fields={[codeField]} send={verify} notice={preview} submitLabel="Verify email" />
      <p className="auth-switch">
        <button type="button" className="linklike" onClick={resend}>Send a new code</button>
        <button type="button" className="linklike" onClick={() => { setResent(''); setStep('email'); }}>Change email</button>
      </p>
      <p role="status">{resent}</p>
    </>)}
    {step === 'password' && <Form key="password" id="auth" fields={passwordFields} send={create} notice={preview} submitLabel="Create account" />}
  </>);
}
