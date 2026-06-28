import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import Logo from './Logo';

const QUICK_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#menu', label: 'Menu' },
  { href: '#contact', label: 'Contact' },
];

const MENU_LINKS = [
  { href: '#menu', label: 'Coffee' },
  { href: '#menu', label: 'Specialty Drinks' },
  { href: '#menu', label: 'Pastries' },
  { href: '#menu', label: 'Cold Drinks' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Link to="/" className="nav__logo">
            <span className="nav__logo-icon">
              <Logo size={26} />
            </span>
            <span className="nav__logo-text">Brew & Bloom</span>
          </Link>
          <p>Artisan coffee, crafted with passion since 2018.</p>
        </div>

        <div className="footer__links">
          <div>
            <h4>Quick Links</h4>
            <ul>
              {QUICK_LINKS.map(({ href, label }) => (
                <li key={label}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Menu</h4>
            <ul>
              {MENU_LINKS.map(({ href, label }) => (
                <li key={label}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Hours</h4>
            <ul>
              <li>Mon – Fri: 7AM – 9PM</li>
              <li>Sat – Sun: 8AM – 10PM</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer__bottom container">
        <p>&copy; 2026 Brew & Bloom. All rights reserved.</p>
        <p className="footer__made-with">
          Made with <Heart size={14} className="icon icon--heart" aria-hidden="true" /> and care
        </p>
      </div>
    </footer>
  );
}
