import { testimonials } from '../data/testimonialsData';
import { useScrollReveal } from '../hooks/useScrollReveal';

export default function Testimonials() {
  const headerRef = useScrollReveal();

  return (
    <section className="testimonials section">
      <div className="container">
        <div className="section__header" ref={headerRef}>
          <span className="section__label">Testimonials</span>
          <h2 className="section__title">What Our Guests Say</h2>
        </div>

        <div className="testimonials__grid">
          {testimonials.map((item) => (
            <TestimonialCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({ item }) {
  const cardRef = useScrollReveal();

  return (
    <blockquote className="testimonial" ref={cardRef}>
      <div className="testimonial__stars">★★★★★</div>
      <p>&ldquo;{item.quote}&rdquo;</p>
      <footer>
        <strong>{item.name}</strong>
        <span>{item.role}</span>
      </footer>
    </blockquote>
  );
}
