import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { Menu, X, ArrowUp } from 'lucide-react';
import { company, nav, moreLinks } from '../data/company';
import { products } from '../data/content';

const Logo = () => <Link to="/" className="logo"><b>GRT</b> <span>Containers</span></Link>;

function Navbar() {
  const [open, setOpen] = useState(false);
  const [raised, setRaised] = useState(false);
  const { pathname } = useLocation();
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setRaised(y > 8));
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  return (
    <header className={`nav ${raised || open ? 'raised' : ''}`}>
      <div className="wrap nav-inner">
        <Logo />
        <button className="burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="menu" className={open ? 'open' : ''} aria-label="Main">
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to}>{({ isActive }) => <>{label}{isActive && <motion.i layoutId="indicator" />}</>}</NavLink>
          ))}
          {moreLinks.map(([to, label]) => <NavLink key={to} to={to} className="mobile-only">{label}</NavLink>)}
          <Link to="/contact#quote" className="btn small">Request a Quote</Link>
        </nav>
      </div>
    </header>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > 900));
  return show ? <button className="top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}><ArrowUp /></button> : null;
}

const Footer = () => (
  <footer className="footer">
    <div className="wrap grid">
      <div className="footer-brand"><Logo /><p>{company.tagline}</p></div>
      <div className="footer-col"><h2>Navigate</h2>{[...nav, ...moreLinks].map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</div>
      <div className="footer-col"><h2>Products</h2>{products.map((p) => <Link key={p.slug} to={`/products/${p.slug}`}>{p.name}</Link>)}</div>
      <address className="footer-col">
        <h2>Contact</h2>
        {[company.address || company.location, company.phone, company.email].filter(Boolean).map((v) => <p key={v}>{v}</p>)}
        <Link to="/contact">Send an enquiry</Link>
      </address>
    </div>
    <p className="wrap legal">© {new Date().getFullYear()} {company.name}</p>
  </footer>
);

export default function Layout({ children }) {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    // Wait for the new page to mount before scrolling to an anchor.
    const t = setTimeout(() => {
      const el = hash && document.getElementById(hash.slice(1));
      if (el) el.scrollIntoView(); else window.scrollTo({ top: 0, behavior: 'instant' });
    }, 80);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Navbar />
      <motion.main id="main" key={pathname} initial={false} animate={{ opacity: 1 }}>{children}</motion.main>
      <Footer />
      <BackToTop />
    </>
  );
}
