import { useState } from 'react';
import {
  Menu as MenuIcon,
  ShoppingBag,
  X,
  Heart,
} from 'lucide-react';
import InstallAppButton from './InstallAppButton.jsx';
import { siteConfig } from '../siteConfig.js';

export function Brand({ footer = false, onClick, name = siteConfig.name, logo = siteConfig.logo }) {
  return (
    <a className={`brand${footer ? ' footer-brand' : ''}`} href="#home" aria-label="Momoyaan home" onClick={onClick}>
      <img className="brand-logo" src={logo} alt="" />
      <span className="brand-name">{name.toLowerCase()}</span>
    </a>
  );
}

export function SiteHeader({ cartCount, onOpenCart }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  function closeMobileNav() {
    setMobileNavOpen(false);
  }

  return (
    <header className="site-header">
      <Brand onClick={closeMobileNav} />
      <button
        className="mobile-menu-toggle"
        type="button"
        aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={mobileNavOpen}
        onClick={() => setMobileNavOpen((open) => !open)}
      >
        {mobileNavOpen ? <X size={21} /> : <MenuIcon size={21} />}
      </button>
      <nav className={`main-nav${mobileNavOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        <a href="#menu" onClick={closeMobileNav}>The menu</a>
        <a href="#our-story" onClick={closeMobileNav}>Our little story</a>
        <a href="#visit" onClick={closeMobileNav}>Come say hi</a>
        <InstallAppButton onInstall={closeMobileNav} />
        <button
          className="cart-button"
          type="button"
          onClick={() => {
            closeMobileNav();
            onOpenCart();
          }}
          aria-label={`Open bag, ${cartCount} ${cartCount === 1 ? 'box' : 'boxes'}`}
        >
          <ShoppingBag size={17} strokeWidth={1.8} />
          <span>Your bag</span>
          <span className="cart-count">{cartCount}</span>
        </button>
      </nav>
    </header>
  );
}

export function SiteFooter({ year }) {
  return (
    <footer className="site-footer">
      <Brand footer />
      <span className="footer-made">Made with <Heart size={13} fill="currentColor" /> in Kolkata.</span>
      <div className="footer-links"><a href="#menu">Menu</a><a href="#our-story">Our story</a><a href="#visit">Find us</a></div>
      <span className="footer-copy">© {year} Momoyaan. All folds reserved.</span>
    </footer>
  );
}
