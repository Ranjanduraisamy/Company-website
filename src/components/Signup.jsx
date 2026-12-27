import { useState } from 'react';
import Form from './Form';
import { auth, useAuth } from '../lib/auth';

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
    name: 'password', label: 'New password', type: 'password', required: true, autoComplete: 'new-password', maxLength: 128, below: Meter,
    check: (v) => (strength(v) >= 2 ? '' : 'Choose a stronger password: 8 or more characters, with a mix of kinds.'),
  },
  {
    name: 'confirm', label: 'Confirm password', type: 'password', required: true, autoComplete: 'new-password', maxLength: 128,
    check: (v, all) => (v === all.password ? '' : 'The two passwords do not match.'),
  },
];

// A password nobody knows, used only to open the account until the person sets their own after verifying.
const throwaway = () => `Aa1!${crypto.randomUUID()}${crypto.randomUUID()}`;
const badCode = 'That code is wrong or has expired. Check it, or send a new one.';

// Creates an account, or resets a forgotten password (`reset`). Both prove the email with a code first.
export default function Signup({ reset = false, step, setStep, onDone }) {
  const { refresh } = useAuth();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [resent, setResent] = useState('');

  const openAccount = async (address) => {
    try {
      await auth((a) => a.signUp.email({ email: address, password: throwaway(), name: address.split('@')[0] }),
        'We could not start your account. Try again in a few minutes.');
    } catch (err) {
      if (!err.code?.includes('EXISTS')) throw err;
    }
  };
  const requestCode = (address) => auth((a) => a.forgetPassword.emailOtp({ email: address }), 'We could not send the code. Try again in a few minutes.');
  const verificationCode = (address) => auth((a) => a.emailOtp.sendVerificationOtp({ email: address, type: 'email-verification' }),
    'We could not send the code. Try again in a few minutes.');

  const sendCode = async (v) => {
    const address = v.email.trim().toLowerCase();
    if (!reset) await openAccount(address);
    await requestCode(address);
    setEmail(address);
    setResent('');
    setStep('code');
  };

  const verify = async (v) => {
    const otp = v.code.trim();
    await auth((a) => a.emailOtp.checkVerificationOtp({ email, otp, type: 'forget-password' }), badCode);
    setCode(otp);
    setResent('');
    setStep('password');
  };

  const finish = async () => { await refresh(); onDone(); };

  const save = async (v) => {
    await auth((a) => a.emailOtp.resetPassword({ email, otp: code, password: v.password }),
      'Your password was not saved. The code may have expired: send a new one.');
    try {
      await auth((a) => a.signIn.email({ email, password: v.password }), 'Your password is saved. Sign in to continue.');
    } catch (err) {
      if (!err.code?.includes('NOT_VERIFIED') && !err.code?.includes('NOT_CONFIRMED')) throw err;
      await verificationCode(email);
      setStep('confirm');
      return '';
    }
    await finish();
    return 'Signed in.';
  };

  const confirmEmail = async (v) => {
    await auth((a) => a.emailOtp.verifyEmail({ email, otp: v.code.trim() }), badCode);
    await finish();
    return 'Signed in.';
  };

  const resend = async () => {
    setResent('');
    try {
      await (step === 'confirm' ? verificationCode(email) : requestCode(email));
      if (step === 'password') setStep('code');
      setResent('A new code is on its way.');
    } catch (err) { setResent(err.message); }
  };

  const number = { email: 1, code: 2, password: 3, confirm: 3 }[step];
  const last = reset ? 'set a new password' : 'create a password';
  return (<>
    <p className="step-count">Step {number} of 3: {['your email', 'verify your email', last][number - 1]}</p>
    {step === 'email' && <Form key="email" id="auth" fields={[emailField]} initial={{ email }} send={sendCode} submitLabel="Send verification code" />}
    {(step === 'code' || step === 'confirm') && (<>
      <p className="sent-to">{step === 'confirm' ? 'One more check. Enter the new code we sent to ' : reset ? 'If there is an account for this address, we sent a code to ' : 'We sent a code to '}<strong>{email}</strong>. Look in your spam folder too.</p>
      <Form key={step} id="auth" fields={[codeField]} send={step === 'confirm' ? confirmEmail : verify} submitLabel="Verify email" />
    </>)}
    {step === 'password' && <Form key="password" id="auth" fields={passwordFields} send={save} submitLabel={reset ? 'Save new password' : 'Create account'} />}
    {step !== 'email' && (<>
      <p className="auth-switch">
        <button type="button" className="linklike" onClick={resend}>Send a new code</button>
        <button type="button" className="linklike" onClick={() => { setResent(''); setStep('email'); }}>Change email</button>
      </p>
      <p role="status">{resent}</p>
    </>)}
  </>);
}
