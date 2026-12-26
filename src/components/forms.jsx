import Form from './Form';
import { products } from '../data/content';

const person = [
  { name: 'name', label: 'Your name', required: true },
  { name: 'phone', label: 'Phone number', type: 'tel', required: true },
  { name: 'email', label: 'Email address', type: 'email', required: true },
];

export const ContactForm = () => <Form id="contact" submitLabel="Send message"
  fields={[...person, { name: 'message', label: 'Message', type: 'textarea', required: true, wide: true }]} />;

export const QuoteForm = ({ product = '' }) => <Form id="quote-form" submitLabel="Request quote" key={product} initial={{ product }}
  fields={[...person,
    { name: 'product', label: 'Container type', type: 'select', required: true, options: products.map((p) => p.name) },
    { name: 'quantity', label: 'Quantity', type: 'number' },
    { name: 'size', label: 'Approximate size' },
    { name: 'details', label: 'What will it be used for', type: 'textarea', required: true, wide: true }]} />;

export const CareerForm = () => <Form id="career" submitLabel="Submit application"
  fields={[...person,
    { name: 'role', label: 'Area of interest', type: 'select', required: true, options: ['Fabrication and welding', 'Painting and finishing', 'Design and engineering', 'Sales and administration', 'Apprenticeship'] },
    { name: 'resume', label: 'Resume', type: 'file', required: true },
    { name: 'note', label: 'Anything else', type: 'textarea', wide: true }]} />;
