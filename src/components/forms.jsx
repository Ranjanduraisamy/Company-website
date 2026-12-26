import Form from './Form';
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

export const EnquiryForm = ({ product = '' }) => <Form id="enquiry" submitLabel="Send enquiry" key={product} initial={{ product }}
  fields={[
    { name: 'name', label: 'Name', required: true, autoComplete: 'name' },
    { name: 'company', label: 'Company', autoComplete: 'organization' },
    { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
    { name: 'phone', label: 'Phone', type: 'tel', required: true, autoComplete: 'tel' },
    { name: 'product', label: 'Product requirement', type: 'select', required: true, wide: true, options: [...products.map((p) => p.name), 'Not sure yet'] },
    { name: 'details', label: 'Project details', type: 'textarea', required: true, wide: true }]} />;
