import { useState } from 'react';
import { Upload, AlertCircle, Eye, EyeOff } from 'lucide-react';

const MAX = 5 * 1024 * 1024;

export function validate(field, value, values = {}) {
  const v = typeof value === 'string' ? value.trim() : value;
  if (field.type === 'file') {
    if (!v) return field.required ? 'Attach your resume.' : '';
    if (!/\.(pdf|docx?)$/i.test(v.name)) return 'Use a PDF, DOC or DOCX file.';
    return v.size > MAX ? 'The file must be 5 MB or smaller.' : '';
  }
  if (!v) return field.required ? `Enter ${field.label.toLowerCase()}.` : '';
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email address, like name@example.com.';
  if (field.type === 'tel' && !/^\+?[\d\s-]{10,15}$/.test(v)) return 'Enter a phone number with 10 to 15 digits.';
  return field.check?.(value, values) || '';
}

// Without `send`, nothing is sent or stored and the form says so.
export default function Form({ id, fields, submitLabel, initial = {}, send, sentMessage, notice }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState({});

  const set = (field, value) => {
    setValues((s) => ({ ...s, [field.name]: value }));
    setStatus('');
    if (errors[field.name]) setErrors((s) => ({ ...s, [field.name]: validate(field, value, { ...values, [field.name]: value }) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    fields.forEach((f) => { const m = validate(f, values[f.name], values); if (m) next[f.name] = m; });
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) e.currentTarget.elements[first].focus();
    if (first || busy) return;
    if (!send) { setStatus('Your details are filled in correctly, but they have not been sent. Online submission is not available yet.'); return; }
    setBusy(true); setStatus('');
    try {
      const message = await send(values);
      setValues(initial);
      setStatus(message ?? sentMessage);
    } catch (err) {
      setStatus(err.message || 'That did not go through. Check your connection and try again.');
    } finally { setBusy(false); }
  };

  return (
    <form id={id} className="form" noValidate onSubmit={onSubmit}>
      {(!send || notice) && <p className="notice"><AlertCircle size={18} aria-hidden="true" /> {notice || 'Preview only: this form is not connected yet, so nothing you enter is sent or saved.'}</p>}
      {fields.map((f) => {
        const fid = `${id}-${f.name}`;
        const common = {
          id: fid, name: f.name, required: f.required, autoComplete: f.autoComplete, inputMode: f.inputMode, maxLength: f.maxLength,
          'aria-invalid': !!errors[f.name], 'aria-describedby': errors[f.name] ? `${fid}-err` : undefined,
        };
        const onChange = (e) => set(f, e.target.value);
        return (
          <div key={f.name} className={`field ${f.wide || f.type === 'file' ? 'wide' : ''}`}>
            <label htmlFor={fid}>{f.label}{f.required ? <span className="req" aria-hidden="true"> *</span> : ' (optional)'}</label>
            {f.type === 'textarea' ? <textarea {...common} rows="4" value={values[f.name] || ''} onChange={onChange} />
              : f.type === 'select' ? (
                <select {...common} value={values[f.name] || ''} onChange={onChange}>
                  <option value="">Choose one</option>{f.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : f.type === 'file' ? (
                <div className="drop" onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) set(f, e.dataTransfer.files[0]); }}>
                  <Upload aria-hidden="true" />
                  <span>{values[f.name]?.name || 'Drop a PDF or Word file here, up to 5 MB, or'}</span>
                  <input {...common} type="file" accept=".pdf,.doc,.docx" onChange={(e) => set(f, e.target.files[0])} />
                </div>
              ) : f.type === 'password' ? (
                <div className="secret">
                  <input {...common} type={shown[f.name] ? 'text' : 'password'} value={values[f.name] || ''} onChange={onChange} />
                  <button type="button" onClick={() => setShown((s) => ({ ...s, [f.name]: !s[f.name] }))}
                    aria-label={`${shown[f.name] ? 'Hide' : 'Show'} ${f.label.toLowerCase()}`} aria-pressed={!!shown[f.name]}>
                    {shown[f.name] ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                  </button>
                </div>
              ) : <input {...common} type={f.type || 'text'} value={values[f.name] || ''} onChange={onChange} />}
            {f.below?.(values[f.name] || '')}
            {errors[f.name] && <span className="error" id={`${fid}-err`}>{errors[f.name]}</span>}
          </div>
        );
      })}
      <div className="wide">
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Please wait…' : submitLabel}</button>
        <p role="status" className="status">{status}</p>
      </div>
    </form>
  );
}
