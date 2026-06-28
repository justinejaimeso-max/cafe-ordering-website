import { useEffect, useState } from 'react';

const STATIC_STATS = [{ num: '50K+', label: 'Cups Served' }];

export default function Hero() {
  const [rating, setRating] = useState({ average: 0, count: 0 });

  useEffect(() => {
    async function loadRating() {
      const { api } = await import('../utils/api');
      const result = await api.getRatingSummary();
      if (result.success) {
        setRating({ average: result.average, count: result.count });
      }
    }
    loadRating();
  }, []);

  const ratingStat = {
    num: rating.count > 0 ? rating.average.toFixed(1) : '—',
    label:
      rating.count > 0
        ? `Customer Rating (${rating.count})`
        : 'Customer Rating',
    hint: rating.count === 0 ? 'Rate us after your order' : null,
  };

  const stats = [...STATIC_STATS, ratingStat];

  return (
    <section className="hero" id="home">
      <div className="hero__bg"></div>
      <div className="hero__overlay"></div>

      <div className="hero__content container">
        <p className="hero__tagline">Est. 2018 · Specialty Coffee</p>
        <h1 className="hero__title">
          Where Every Cup
          <br />
          <em>Tells a Story</em>
        </h1>
        <p className="hero__desc">
          Handcrafted espresso, single-origin pour-overs, and freshly baked pastries — served in a
          space designed for connection.
        </p>

        <div className="hero__actions">
          <a href="#menu" className="btn btn--primary">
            Explore Menu
          </a>
          <a href="#about" className="btn btn--outline">
            Our Story
          </a>
        </div>

        <div className="hero__stats">
          {stats.map(({ num, label, hint }) => (
            <div className="hero__stat" key={label}>
              <span className="hero__stat-num">{num}</span>
              <span className="hero__stat-label">{label}</span>
              {hint && <span className="hero__stat-hint">{hint}</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="hero__scroll">
        <span></span>
        <div className="hero__scroll-line"></div>
      </div>
    </section>
  );
}
