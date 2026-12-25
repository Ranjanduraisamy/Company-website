import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { Menu, X, ArrowUp, MapPin, Phone, Mail } from 'lucide-react';
import { company, nav } from '../data/company';
import { products } from '../data/content';

const Logo = () => <Link to="/" className="logo" aria-label="GRT Containers home"><b>GRT</b><span>Containers</span></Link>;

function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Logo />
        <button className="burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X /> : <Menu />}
        </button>
        <nav id="menu" className={open ? 'open' : ''} aria-label="Main">
          {nav.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'}>
              {({ isActive }) => <>{label}{isActive && <motion.i layoutId="indicator" />}</>}
            </NavLink>
          ))}
          <Link to="/contact#quote" className="btn small">Get a quote</Link>
        </nav>
      </div>
    </header>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > 600));
  return show ? <button className="top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}><ArrowUp /></button> : null;
}

const Footer = () => (
  <footer className="footer">
    <div className="wrap footer-grid">
      <div><Logo /><p>{company.tagline}</p></div>
      <div><h2>Company</h2>{nav.slice(1).map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</div>
      <div><h2>Products</h2>{products.map((p) => <Link key={p.slug} to={`/products/${p.slug}`}>{p.name}</Link>)}</div>
      <address><h2>Contact</h2>
        <p><MapPin size={16} /> {company.address}</p><p><Phone size={16} /> {company.phone}</p><p><Mail size={16} /> {company.email}</p>
      </address>
    </div>
    <p className="wrap legal">© {new Date().getFullYear()} {company.name}, {company.location}</p>
  </footer>
);

export default function Layout({ children }) {
  const { pathname, hash } = useLocation();
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (loading) return;
    // Wait for the new page to mount before scrolling to an anchor.
    const t = setTimeout(() => {
      const el = hash && document.getElementById(hash.slice(1));
      if (el) el.scrollIntoView(); else window.scrollTo({ top: 0, behavior: 'instant' });
    }, 80);
    return () => clearTimeout(t);
  }, [pathname, hash, loading]);

  return (
    <>
      <AnimatePresence>
        {loading && <motion.div className="loader" exit={{ opacity: 0 }} aria-hidden="true"><span><i /><i /><i /><i /><i /></span></motion.div>}
      </AnimatePresence>
      <a href="#main" className="skip">Skip to content</a>
      <Navbar />
      <motion.main id="main" key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>{children}</motion.main>
      <Footer />
      <BackToTop />
    </>
  );
}
