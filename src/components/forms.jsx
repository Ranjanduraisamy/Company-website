import { Link, useLocation } from 'react-router-dom';
import Form from './Form';
import { authReady, useAuth } from '../lib/auth';
import { products } from '../data/content';

const person = [
  { name: 'name', label: 'Your name', required: true },
  { name: 'phone', label: 'Phone number', type: 'tel', required: true },
  { name: 'email', label: 'Email address', type: 'email', required: true },
];

export const CareerForm = () => <Form id="career" submitLabel="Submit application"
  fields={[...person,
    { name: 'role', label: 'Area of interest', type: 'select', required: true, options: ['Fabrication and welding', 'Painting and finishing', 'Design and engineering', 'Sales and administration', 'Apprenticeship'] },
    { name: 'resume', label: 'Resume', type: 'file', required: true },
    { name: 'note', label: 'Anything else', type: 'textarea', wide: true }]} />;

const enquiryFields = [
    { name: 'name', label: 'Name', required: true, autoComplete: 'name' },
    { name: 'company', label: 'Company', required: true, autoComplete: 'organization' },
    { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
    { name: 'phone', label: 'Phone', type: 'tel', required: true, autoComplete: 'tel' },
    { name: 'product', label: 'Product requirement', type: 'select', required: true, wide: true, options: [...products.map((p) => p.name), 'Not sure yet'] },
    { name: 'details', label: 'Message', type: 'textarea', wide: true }];

export function EnquiryForm({ product = '' }) {
  const { user, loading, client, signOut } = useAuth();
  const { pathname } = useLocation();

  // Accounts are not configured yet: keep the preview form, which says nothing is sent.
  if (!authReady) return <Form id="enquiry" submitLabel="Request a Quote" key={product} initial={{ product }} fields={enquiryFields} />;
  if (loading) return <p>Checking your sign-in…</p>;
  if (!user) {
    const next = encodeURIComponent(`${pathname}#enquiry`);
    return (
      <div className="gate" id="enquiry">
        <h3>Sign in to request a quote</h3>
        <p>Use your account, or create one with your email address.</p>
        <div className="actions">
          <Link className="btn" to={`/login?next=${next}`}>Sign in</Link>
          <Link className="btn ghost" to={`/login?mode=signup&next=${next}`}>Create account</Link>
        </div>
      </div>
    );
  }
  const send = async (v) => {
    const { error } = await (await client()).from('quote_requests').insert({
      name: v.name.trim(), company: v.company.trim(), email: v.email.trim(), phone: v.phone.trim(),
      product: v.product, message: (v.details || '').trim(),
    });
    if (error) throw new Error('Your request was not saved. Try again in a few minutes.');
  };
  return (<>
    <p className="signed">Signed in as {user.email} <button type="button" className="linklike" onClick={signOut}>Sign out</button></p>
    <Form id="enquiry" submitLabel="Request a Quote" key={`${user.id}-${product}`} fields={enquiryFields} send={send}
      sentMessage="Request received. We will contact you using the details you gave."
      initial={{ product, email: user.email, name: user.user_metadata?.name || '' }} />
  </>);
}
