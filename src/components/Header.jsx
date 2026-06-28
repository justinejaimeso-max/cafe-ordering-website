import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLogout } from '../hooks/useLogout';
import { useActiveSection } from '../hooks/useActiveSection';
import Logo from './Logo';

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#menu', label: 'Menu' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#contact', label: 'Contact' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeSection = useActiveSection();
  const { user } = useAuth();
  const logout = useLogout();
  const { totalItems } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const isShop = location.pathname === '/menu';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const handleNavClick = (href) => {
    closeMenu();
    if (!isHome) {
      navigate('/' + href);
    }
  };

  const handleLogout = async () => {
    closeMenu();
    await logout();
  };

  return (
    <header
      className={`header${scrolled || !isHome ? ' scrolled' : ''}`}
      id="header"
    >
      {menuOpen && (
        <button
          type="button"
          className="nav__overlay"
          onClick={closeMenu}
          aria-label="Close menu"
        />
      )}

      <nav className="nav container">
        <Link to="/" className="nav__logo" onClick={closeMenu}>
          <span className="nav__logo-icon">
            <Logo size={26} />
          </span>
          <span className="nav__logo-text">Brew & Bloom</span>
        </Link>

        <button
          className={`nav__toggle${menuOpen ? ' active' : ''}`}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <ul className={`nav__menu${menuOpen ? ' active' : ''}`}>
          {NAV_LINKS.map(({ href, label }) => {
            const sectionId = href.slice(1);
            const isMenuLink = sectionId === 'menu';

            if (isMenuLink) {
              return (
                <li key={href}>
                  <Link
                    to="/menu"
                    className={`nav__link${isShop ? ' active' : ''}`}
                    onClick={closeMenu}
                  >
                    {label}
                  </Link>
                </li>
              );
            }

            return (
              <li key={href}>
                <a
                  href={isHome ? href : '/' + href}
                  className={`nav__link${isHome && activeSection === sectionId ? ' active' : ''}`}
                  onClick={(e) => {
                    if (!isHome) {
                      e.preventDefault();
                      handleNavClick(href);
                    } else {
                      closeMenu();
                    }
                  }}
                >
                  {label}
                </a>
              </li>
            );
          })}

          {user?.role !== 'admin' && (
            <li>
              <Link to="/cart" className="nav__cart" onClick={closeMenu}>
                <ShoppingCart size={18} strokeWidth={2} aria-hidden="true" />
                Cart
                {totalItems > 0 && <span className="nav__cart-badge">{totalItems}</span>}
              </Link>
            </li>
          )}

          {user ? (
            <>
              {user.role === 'customer' && (
                <li>
                  <Link to="/my-orders" className="nav__link" onClick={closeMenu}>
                    My Orders
                  </Link>
                </li>
              )}
              {user.role === 'admin' && (
                <li>
                  <Link to="/admin" className="nav__link" onClick={closeMenu}>
                    Admin
                  </Link>
                </li>
              )}
              <li>
                <button type="button" className="nav__logout" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className="nav__link" onClick={closeMenu}>
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="nav__cta" onClick={closeMenu}>
                  Sign Up
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
