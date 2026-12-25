import { lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import Art from '../components/Art';
import { Section, Reveal, ProductGrid, Steps, Draft, useTitle } from '../components/ui';
import { ContactForm, QuoteForm } from '../components/forms';
import { products, industries, process, checks } from '../data/content';
import { company } from '../data/company';

// Loaded separately so the 3D library does not delay the first screen.
const ContainerShowcase = lazy(() => import('../components/container3d/ContainerShowcase'));

function Hero() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 120]);
  return (
    <section className="hero" ref={ref}>
      <div className="wrap hero-inner">
        <div>
          <h1>Engineering Containers. Building Possibilities.</h1>
          <p>Storage units, site offices, truck and vehicle bodies, and custom industrial containers, made in Karur, Tamil Nadu.</p>
          <div className="actions"><Link className="btn" to="/contact#quote">Request a quote</Link><Link className="btn ghost" to="/products">See our products</Link></div>
        </div>
        <motion.div style={{ y }} className="hero-art"><Art name="truck" /></motion.div>
      </div>
      <div className="corrugation" aria-hidden="true" />
    </section>
  );
}

export default function Home() {
  useTitle();
  return (
    <>
      <Hero />
      <Suspense fallback={<div className="showcase-loading" />}><ContainerShowcase /></Suspense>
      <Section title="Containers made around the job">
        <Reveal><p className="lead">{company.name} manufactures industrial and commercial containers in {company.location}. Whether the unit stays on a site or travels on a chassis, the design starts with how you will use it.</p></Reveal>
      </Section>
      <Section tone="white" title="Our products"><ProductGrid items={products} /></Section>
      <Section title="About GRT Containers">
        <div className="split"><Reveal><p>We build steel containers and bodies for businesses that need dependable space, on the ground or on the road.</p><Draft>company history, year established and team details.</Draft><Link className="textlink" to="/about">More about us</Link></Reveal><Art name="office" /></div>
      </Section>
      <Section tone="dark" title="Industries and applications"><Steps items={industries} /><Link className="textlink" to="/industries">All industries</Link></Section>
      <Section title="From requirement to dispatch" intro="How an order moves through the workshop."><Steps items={process} numbered /><Draft>that this process, and the inspection points below, match the workshop.</Draft><Link className="textlink" to="/manufacturing">Manufacturing</Link></Section>
      <Section tone="dark" title="Quality and engineering">
        <div className="split"><Art name="workshop" /><div><Steps items={checks.slice(0, 3)} /><Link className="textlink" to="/quality">Our quality approach</Link></div></div>
      </Section>
      <Section tone="white" title="Projects and gallery" intro="Photographs of completed GRT work will appear here.">
        <div className="gallery">{['storage', 'office', 'truck'].map((a) => <div className="frame" key={a}><Art name={a} /></div>)}</div>
        <Link className="textlink" to="/projects">Open the gallery</Link>
      </Section>
      <Section title="Work with us" intro="We welcome applications from fabricators, welders, painters, designers and people who want to learn the trade.">
        <Link className="btn dark" to="/careers">Apply for a role</Link>
      </Section>
      <Section tone="white" title="Request a quote or get in touch">
        <div className="two"><div><h3>Request a quote</h3><QuoteForm /></div><div><h3>Send a message</h3><ContactForm /></div></div>
      </Section>
    </>
  );
}
