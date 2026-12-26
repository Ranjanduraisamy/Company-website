import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, Cog, PenTool, Weight, Ruler, ShieldCheck } from 'lucide-react';
import HeroScroll from '../components/HeroScroll';
import Photo from '../components/Photo';
import IndustryTiles from '../components/IndustryTiles';
import { ProductCard, Reveal, useTitle } from '../components/ui';
import { EnquiryForm } from '../components/forms';
import { products, stages } from '../data/content';
import { company } from '../data/company';

const cards = ['truck-mounted', 'portable-storage', 'site-office', 'custom-industrial'].map((slug) => products.find((p) => p.slug === slug));

const reasons = [
  [Cog, 'Engineering-driven manufacturing', 'Each unit starts from how it will be used and an agreed drawing.'],
  [PenTool, 'Custom-built solutions', 'Sizes, openings and fittings adapted to your requirement.'],
  [Weight, 'Heavy-duty construction', 'Steel structure planned around the load and how it is moved.'],
  [Ruler, 'Practical industrial design', 'Doors, locks and layouts that suit the daily job.'],
  [ShieldCheck, 'Quality-focused production', 'Dimensions, welds and finish checked before dispatch.'],
];

function Products() {
  const track = useRef(null);
  const slide = (d) => track.current.scrollBy({ left: d * track.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <section className="section" id="collection">
      <div className="wrap">
        <Reveal className="split-head">
          <h2>Container solutions for diverse industries.</h2>
          <div>
            <p>Transportation, storage, site work and custom builds, each made to an agreed specification.</p>
            <div className="arrows">
              <button onClick={() => slide(-1)} aria-label="Previous product"><ArrowLeft /></button>
              <button onClick={() => slide(1)} aria-label="Next product"><ArrowRight /></button>
            </div>
          </div>
        </Reveal>
        <div className="carousel" ref={track}>{cards.map((p) => <ProductCard key={p.slug} p={p} />)}</div>
        <Link className="textlink" to="/products">All products, including vehicle-mounted bodies</Link>
      </div>
    </section>
  );
}

function Manufacturing() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  return (
    <section className="forge" ref={ref}>
      <motion.div className="forge-bg" style={{ y }}><Photo name="workshop" alt="" width={2000} /></motion.div>
      <div className="wrap">
        <Reveal className="forge-copy">
          <h2>Precision manufacturing, from steel to solution.</h2>
          <p>Steel fabrication, structural engineering, welding, surface finishing and inspection, in that order.</p>
          <Link className="btn ghost" to="/manufacturing">Explore Our Process <ArrowRight size={18} /></Link>
        </Reveal>
        <ol className="stages">
          {stages.map(([title, text, photo], i) => (
            <li key={title} className={`glass ${photo ? '' : 'no-photo'}`}>
              {photo ? <Photo name={photo} width={600} /> : <ShieldCheck className="stage-icon" aria-hidden="true" />}
              <div><span>0{i + 1}</span><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function Home() {
  useTitle();
  return (
    <>
      <HeroScroll />
      <Products />
      <Manufacturing />

      <section className="section">
        <div className="wrap">
          <Reveal className="split-head"><h2>Built on engineering, driven by reliability.</h2><p>Why teams bring a container requirement to GRT Containers in Karur.</p></Reveal>
          <div className="why">
            <ul>{reasons.map(([Icon, title, text]) => <li key={title}><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></li>)}</ul>
            <div className="why-photo"><Photo name="corrugated" width={900} /></div>
          </div>
        </div>
      </section>

      <section className="section raised">
        <div className="wrap">
          <Reveal className="split-head"><h2>Industries we build for</h2><p>Different work, different openings, fittings and handling.</p></Reveal>
          <IndustryTiles />
        </div>
      </section>

      <section className="contact" id="enquiry-section">
        <div className="contact-bg"><Photo name="cabin" alt="" width={1400} /></div>
        <div className="wrap grid">
          <Reveal className="contact-head">
            <h2>Let’s build something that moves industry <em>forward.</em></h2>
            <p>Tell us the size, use and site. {company.location}.</p>
          </Reveal>
          <div className="contact-form glass"><EnquiryForm /></div>
        </div>
      </section>
    </>
  );
}
