import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Art from '../components/Art';
import { PageHead, Section, QuoteBand, useTitle } from '../components/ui';
import { products } from '../data/content';

// Add real projects here; set `src` to a photo in public/images to replace the drawing.
const items = products.map((p) => ({ id: p.slug, type: p.name, art: p.art, title: '[Project name]', src: '' }));

export default function Projects() {
  useTitle('Projects and gallery');
  const [filter, setFilter] = useState('All');
  const shown = items.filter((i) => filter === 'All' || i.type === filter);
  return (<>
    <PageHead title="Projects and gallery" intro="These are illustrations holding the place of photographs from completed work." />
    <Section>
      <div className="filters" role="group" aria-label="Filter by product">
        {['All', ...products.map((p) => p.name)].map((f) => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <motion.div layout className="gallery">
        <AnimatePresence mode="popLayout">
          {shown.map((i) => (
            <motion.figure layout key={i.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="frame"><Art name={i.art} src={i.src} /></div><figcaption><strong>{i.title}</strong><br />{i.type}</figcaption>
            </motion.figure>
          ))}
        </AnimatePresence>
      </motion.div>
    </Section>
    <QuoteBand />
  </>);
}
