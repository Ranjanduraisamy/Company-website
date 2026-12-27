import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { Menu, X, ArrowUp, ArrowRight, ChevronDown } from 'lucide-react';
import { company, nav, moreLinks } from '../data/company';
import { products } from '../data/content';
import { useAuth } from '../lib/auth';
import usePointerEffects from './usePointerEffects';

const Logo = () => <Link to="/" className="logo" aria-label="GRT Containers, home"><b>GRT</b><i aria-hidden="true" /><span>CONTAINERS</span></Link>;

function Navbar() {
  const [open, setOpen] = useState(false);
  const [raised, setRaised] = useState(false);
  const { pathname } = useLocation();
  const { scrollY } = useScroll();
  const { user, signOut } = useAuth();
  useMotionValueEvent(scrollY, 'change', (y) => setRaised(y > 24));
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
          {nav.map(([to, label]) => {
            const link = (
              <NavLink to={to} end={to === '/'}>
                {({ isActive }) => <>{label}{label === 'Products' && <ChevronDown size={14} aria-hidden="true" />}{isActive && <motion.u layoutId="indicator" />}</>}
              </NavLink>
            );
            return label !== 'Products' ? <span key={to}>{link}</span> : (
              <div key={to} className="drop-menu">
                {link}
                <div className="submenu">{products.map((p) => <Link key={p.slug} to={`/products/${p.slug}`} onClick={(e) => e.currentTarget.blur()}>{p.name}</Link>)}</div>
              </div>
            );
          })}
          {moreLinks.map(([to, label]) => <NavLink key={to} to={to} className="mobile-only">{label}</NavLink>)}
          {user ? <button type="button" className="linklike" onClick={signOut}>Sign out</button> : <NavLink to="/login">Sign in</NavLink>}
          <Link to="/contact#quote" className="btn outline small">Request a Quote <ArrowRight size={16} /></Link>
        </nav>
      </div>
    </header>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > 1400));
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
    <p className="wrap legal">© {new Date().getFullYear()} {company.name}. Photographs are representative stock images, not GRT products or premises.</p>
  </footer>
);

export default function Layout({ children }) {
  const { pathname, hash } = useLocation();
  usePointerEffects();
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
      <motion.main id="main" key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>{children}</motion.main>
      <Footer />
      <BackToTop />
    </>
  );
}
