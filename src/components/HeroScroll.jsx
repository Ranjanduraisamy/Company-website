import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Art from './Art';

const circles = ['Engineering', 'Manufacturing', 'Reliability'];
const notes = ['Corrugated steel side wall', 'Cargo doors and locking rods', 'Corner castings', 'Structural front wall'];

export default function HeroScroll() {
  const section = useRef(null), stage = useRef(null), canvas = useRef(null);
  const still = useReducedMotion();
  const [state, setState] = useState('loading'); // loading | live | failed
  const animated = !still && state !== 'failed';

  useEffect(() => {
    if (still) return undefined; // reduced motion: poster and a fixed triangle, no 3D download
    let api, cancelled = false;
    const load = async () => {
      try {
        const [{ createHeroScene }] = await Promise.all([import('./container3d/heroScene'), document.fonts.load('700 100px "Space Grotesk Variable"')]);
        if (cancelled) return;
        api = createHeroScene({ section: section.current, stage: stage.current, canvas: canvas.current });
        setState('live');
      } catch {
        if (!cancelled) setState('failed'); // no WebGL or the chunk did not load: the poster stays
      }
    };
    const id = setTimeout(load, 150);
    return () => { cancelled = true; clearTimeout(id); api?.dispose(); };
  }, [still]);

  return (
    <section ref={section} className={`hero ${animated ? 'animated' : 'static'} ${state}`}>
      <div className="hero-stage" ref={stage}>
        <div className="studio-bg" aria-hidden="true" />
        <div className="hero-poster"><Art name="hero" eager /></div>
        <canvas ref={canvas} role="img" aria-label="A white GRT container with orange locking rods turning to show its front, side and rear" />

        <div className="wrap hero-copy">
          <p className="kicker">Container solutions</p>
          <h1>Engineered for the journey. <em>Built for the industry.</em></h1>
          <p>Engineering and manufacturing dependable container solutions for transportation, storage and industrial applications.</p>
          <div className="actions">
            <Link className="btn" to="/#collection">Explore Our Products <ArrowRight size={18} /></Link>
            <Link className="btn ghost" to="/#enquiry-section">Discuss Your Requirement</Link>
          </div>
        </div>

        <ul className="annotations" aria-hidden="true">{notes.map((n) => <li key={n}><span>{n}</span></li>)}</ul>
        <ul className="circles">{circles.map((c) => <li key={c}><span>{c}</span></li>)}</ul>
        <p className="scroll-cue" aria-hidden="true">Scroll to explore</p>
      </div>
    </section>
  );
}
