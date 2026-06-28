import { Leaf, Flame, Sparkles } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const FEATURES = [
  {
    Icon: Leaf,
    title: 'Ethically Sourced',
    description: 'Direct trade with certified organic farms',
  },
  {
    Icon: Flame,
    title: 'Small-Batch Roasted',
    description: 'Freshly roasted weekly in our micro-roastery',
  },
  {
    Icon: Sparkles,
    title: 'Expert Baristas',
    description: 'SCA-certified team with 10+ years combined',
  },
];

export default function About() {
  const gridRef = useScrollReveal();

  return (
    <section className="about section" id="about">
      <div className="container">
        <div className="about__grid" ref={gridRef}>
          <div className="about__images">
            <div className="about__img about__img--main">
              <img
                src="https://images.unsplash.com/photo-1495474472283-4d71bcdd2085?w=600&q=80"
                alt="Barista pouring latte art"
              />
            </div>
            <div className="about__img about__img--secondary">
              <img
                src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=400&q=80"
                alt="Coffee beans close-up"
              />
            </div>
            <div className="about__badge">
              <span className="about__badge-num">7</span>
              <span className="about__badge-text">
                Years of
                <br />
                Excellence
              </span>
            </div>
          </div>

          <div className="about__content">
            <span className="section__label">Our Story</span>
            <h2 className="section__title">
              Crafted with Purpose,
              <br />
              Served with Heart
            </h2>
            <p className="about__text">
              Brew & Bloom began with a simple belief: great coffee is an experience, not just a
              beverage. We source directly from small farms across Ethiopia, Colombia, and
              Guatemala — building relationships that honor both the farmer and the cup.
            </p>
            <p className="about__text">
              Every bean is roasted in-house, every drink prepared by trained baristas who treat
              their craft as an art form. Step inside and you&apos;ll find more than coffee — you&apos;ll
              find a community.
            </p>

            <ul className="about__features">
              {FEATURES.map(({ Icon, title, description }) => (
                <li key={title}>
                  <div className="about__feature-icon">
                    <Icon size={22} strokeWidth={2} aria-hidden="true" />
                  </div>
                  <div>
                    <strong>{title}</strong>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
