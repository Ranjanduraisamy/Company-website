import { Link, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { PageHead, Section, useTitle } from '../components/ui';
import { EnquiryForm } from '../components/forms';
import { products } from '../data/content';
import NotFound from './NotFound';

const List = ({ items }) => <ul className="ticks">{items.map((i) => <li key={i}><Check size={18} aria-hidden="true" />{i}</li>)}</ul>;

export default function ProductDetail() {
  const { slug } = useParams();
  const p = products.find((x) => x.slug === slug);
  useTitle(p?.name);
  if (!p) return <NotFound />;
  return (<>
    <PageHead title={p.name} intro={p.summary} art={p.art} photo={p.photo} />
    <Section>
      <div className="two"><div><h2>Typical uses</h2><List items={p.uses} /></div><div><h2>Options to discuss</h2><List items={p.options} /></div></div>
    </Section>
    <Section tone="white" title="Specifications">
      <table><tbody>{['Dimensions', 'Steel grade and thickness', 'Load capacity', 'Surface finish', 'Lead time'].map((r) => <tr key={r}><th scope="row">{r}</th><td>[To be provided by GRT]</td></tr>)}</tbody></table>
      <p><Link className="textlink" to="/products">All products</Link></p>
    </Section>
    <Section title="Request a quote"><EnquiryForm product={p.name} /></Section>
  </>);
}
