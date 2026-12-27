import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Art from './Art';
import Photo from './Photo';
import { company } from '../data/company';

export const Reveal = ({ children, className }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5 }}>{children}</motion.div>
);

export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} | ${company.name}` : `${company.name} | ${company.tagline}`; }, [title]);
}

export const Section = ({ tone = '', title, intro, children }) => (
  <section className={`section ${tone}`}>
    <div className="wrap">
      {title && <Reveal className="head"><h2>{title}</h2>{intro && <p>{intro}</p>}</Reveal>}
      {children}
    </div>
  </section>
);

export const PageHead = ({ title, intro, art, photo }) => (
  <header className="pagehead">
    <div className="wrap grid">
      <div className="pagehead-copy"><h1>{title}</h1><p>{intro}</p></div>
      {(photo || art) && <div className="pagehead-art">{photo ? <Photo name={photo} eager /> : <Art name={art} eager />}</div>}
    </div>
  </header>
);

export const Draft = ({ children }) => <p className="draft"><strong>To be confirmed:</strong> {children}</p>;

export const ProductCard = ({ p }) => (
  <Link to={`/products/${p.slug}`} className="card tilt">
    <div className="card-media">{p.photo ? <Photo name={p.photo} width={900} /> : <Art name={p.art} />}</div>
    <div className="card-body">
      <h3>{p.name}</h3><p>{p.summary}</p>
      <span className="more">Explore Product <i aria-hidden="true"><ArrowRight size={16} /></i></span>
    </div>
  </Link>
);

export const ProductGrid = ({ items }) => <div className="products">{items.map((p) => <ProductCard key={p.slug} p={p} />)}</div>;

export const Steps = ({ items, numbered }) => {
  const Tag = numbered ? 'ol' : 'ul';
  return <Tag className={`steps ${numbered ? 'numbered' : ''}`}>{items.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</Tag>;
};

export const QuoteBand = () => (
  <section className="section band">
    <div className="wrap band-inner">
      <div><h2>Tell us what you need to store, house or carry</h2><p>Share the size, use and site, and we will take it from there.</p></div>
      <Link to="/contact#quote" className="btn">Request a quote</Link>
    </div>
  </section>
);
