import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Art from '../components/Art';
import { Reveal, useTitle } from '../components/ui';
import { EnquiryForm } from '../components/forms';
import { products, industries, capabilities } from '../data/content';
import { company } from '../data/company';

// The 3D library loads after the first paint; a still render of the same view shows until then.
const HeroCanvas = lazy(() => import('../components/container3d/HeroCanvas'));

const cards = ['truck-mounted', 'portable-storage', 'site-office', 'custom-industrial'].map((slug) => products.find((p) => p.slug === slug));

function Hero() {
  const [load, setLoad] = useState(false);
  const [live, setLive] = useState(false);
  const ready = useCallback(() => setLive(true), []);
  useEffect(() => {
    // Parallax needs a mouse or trackpad. Elsewhere the still render is the same view, with nothing to download.
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
    const id = idle(() => setLoad(true), { timeout: 1500 });
    return () => (window.cancelIdleCallback || clearTimeout)(id);
  }, []);
  return (
    <section className="hero">
      <div className="wrap grid hero-grid">
        <div className="hero-copy">
          <h1>BUILT FOR THE NEXT MOVE.</h1>
          <p>Precision-engineered container solutions for transportation, storage and industry.</p>
          <div className="actions">
            <Link className="btn" to="/#collection">EXPLORE OUR SOLUTIONS</Link>
            <Link className="btn ghost" to="/about">DISCOVER GRT</Link>
          </div>
        </div>
        <div className={`hero-stage ${live ? 'live' : ''}`}>
          <Art name="hero" eager />
          {load && <Suspense fallback={null}><HeroCanvas onReady={ready} /></Suspense>}
        </div>
      </div>
      <div className="wrap">
        <dl className="datum">
          <div><dt>Shown</dt><dd>20 ft cargo container</dd></div>
          <div><dt>Finish</dt><dd>White, silver frame</dd></div>
          <div><dt>Made in</dt><dd>{company.location}</dd></div>
        </dl>
      </div>
    </section>
  );
}

export default function Home() {
  useTitle();
  return (
    <>
      <Hero />

      <section className="section white" id="collection">
        <div className="wrap">
          <Reveal className="head"><h2>ENGINEERED FOR EVERY APPLICATION.</h2></Reveal>
          <div className="collection">
            {cards.map((p) => (
              <Reveal key={p.slug} className="card-cell">
                <Link to={`/products/${p.slug}`} className="card">
                  <div className="card-art"><Art name={p.art} /></div>
                  <h3>{p.name}</h3><p>{p.summary}</p><span className="more">Explore product</span>
                </Link>
              </Reveal>
            ))}
          </div>
          <Link className="textlink" to="/products">All products, including vehicle-mounted bodies</Link>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal className="head"><h2>PRECISION MEETS PERFORMANCE.</h2><p>Each unit starts with how it will be used. We agree the drawing, build to it, and check the finished container against it.</p></Reveal>
          {capabilities.map(([title, text, art], i) => (
            <Reveal key={title} className={`grid capability ${i % 2 ? 'flip' : ''}`}>
              <div className="capability-art"><Art name={art} /></div>
              <div className="capability-copy"><h3>{title}</h3><p>{text}</p></div>
            </Reveal>
          ))}
          <Link className="textlink" to="/manufacturing">How an order moves through manufacturing</Link>
        </div>
      </section>

      <section className="section white">
        <div className="wrap grid">
          <Reveal className="side-head"><h2>Industries served</h2></Reveal>
          <ul className="rows">{industries.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid about">
          <Reveal className="side-head"><h2>About GRT</h2></Reveal>
          <Reveal className="about-copy">
            <p className="lead">GRT Containers is an engineering-focused container manufacturing brand based in Karur, Tamil Nadu.</p>
            <ul className="principles">
              <li><h3>Engineering quality</h3><p>Built to an agreed drawing.</p></li>
              <li><h3>Practical design</h3><p>Openings and fittings that suit the daily job.</p></li>
              <li><h3>Durability</h3><p>Steel structure and protective coating suited to the site.</p></li>
              <li><h3>Custom solutions</h3><p>Sizes and layouts adapted to your requirement.</p></li>
              <li><h3>Manufacturing capability</h3><p>Fabrication, finishing and fit-out for each order.</p></li>
            </ul>
            <Link className="textlink" to="/about">More about GRT</Link>
          </Reveal>
        </div>
      </section>

      <section className="section white" id="enquiry-section">
        <div className="wrap grid">
          <Reveal className="contact-head"><h2>LET'S BUILD SOMETHING THAT MOVES YOUR BUSINESS FORWARD.</h2></Reveal>
          <div className="contact-form"><EnquiryForm /></div>
        </div>
      </section>
    </>
  );
}
