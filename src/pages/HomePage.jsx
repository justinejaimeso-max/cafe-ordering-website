import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../components/Hero';
import About from '../components/About';
import Menu from '../components/Menu';
import Gallery from '../components/Gallery';
import Testimonials from '../components/Testimonials';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import CartToast from '../components/CartToast';
import { scrollToSection } from '../hooks/useIsMobile';

export default function HomePage() {
  const location = useLocation();

  useEffect(() => {
    if (location.state?.scrollTo === 'menu') {
      setTimeout(() => scrollToSection('menu', 'smooth'), 100);
      window.history.replaceState({}, '');
    }
  }, [location.state]);

  return (
    <>
      <Header />
      <CartToast />
      <main>
        <Hero />
        <About />
        <Menu />
        <Gallery />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
