import { useState } from 'react';
import { MapPin, Clock, Phone, CheckCircle2 } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const CONTACT_DETAILS = [
  {
    Icon: MapPin,
    title: 'Location',
    lines: ['42 Artisan Lane, Makati City', 'Metro Manila, Philippines'],
  },
  {
    Icon: Clock,
    title: 'Hours',
    lines: ['Mon – Fri: 7:00 AM – 9:00 PM', 'Sat – Sun: 8:00 AM – 10:00 PM'],
  },
  {
    Icon: Phone,
    title: 'Contact',
    lines: ['+63 917 123 4567', 'hello@brewandbloom.com'],
  },
];

const SOCIAL_LINKS = ['Instagram', 'Facebook', 'Twitter'];

const GUEST_OPTIONS = ['1 Guest', '2 Guests', '3 Guests', '4 Guests', '5+ Guests'];

export default function Contact() {
  const infoRef = useScrollReveal();
  const formRef = useScrollReveal();

  return (
    <section className="contact section" id="contact">
      <div className="container">
        <div className="contact__grid">
          <div className="contact__info" ref={infoRef}>
            <span className="section__label">Visit Us</span>
            <h2 className="section__title">
              We&apos;d Love to
              <br />
              See You
            </h2>
            <p className="contact__text">
              Whether it&apos;s your first visit or your hundredth, there&apos;s always a warm seat and a
              perfect cup waiting for you.
            </p>

            <div className="contact__details">
              {CONTACT_DETAILS.map(({ Icon, title, lines }) => (
                <div className="contact__detail" key={title}>
                  <div className="contact__icon">
                    <Icon size={22} strokeWidth={2} aria-hidden="true" />
                  </div>
                  <div>
                    <strong>{title}</strong>
                    <p>
                      {lines.map((line, i) => (
                        <span key={line}>
                          {line}
                          {i < lines.length - 1 && <br />}
                        </span>
                      ))}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="contact__social">
              {SOCIAL_LINKS.map((name) => (
                <a key={name} href="#" aria-label={name}>
                  {name}
                </a>
              ))}
            </div>
          </div>

          <div ref={formRef}>
            <ReservationForm />
          </div>
        </div>
      </div>
    </section>
  );
}

function ReservationForm() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    guests: '',
    message: '',
  });

  const today = new Date().toISOString().split('T')[0];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="contact__form">
        <div className="form-success">
          <div className="form-success__icon">
            <CheckCircle2 size={48} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <h3>Reservation Received!</h3>
          <p>
            Thank you, {formData.name}! We&apos;ll confirm your reservation for {formData.guests}{' '}
            shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form className="contact__form" onSubmit={handleSubmit}>
      <h3>Reserve a Table</h3>

      <div className="form__group">
        <label htmlFor="name">Full Name</label>
        <input
          type="text"
          id="name"
          name="name"
          placeholder="Your name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form__row">
        <div className="form__group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="you@email.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form__group">
          <label htmlFor="phone">Phone</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            placeholder="+63 9XX XXX XXXX"
            value={formData.phone}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form__row">
        <div className="form__group">
          <label htmlFor="date">Date</label>
          <input
            type="date"
            id="date"
            name="date"
            min={today}
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form__group">
          <label htmlFor="guests">Guests</label>
          <select
            id="guests"
            name="guests"
            value={formData.guests}
            onChange={handleChange}
            required
          >
            <option value="">Select</option>
            {GUEST_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form__group">
        <label htmlFor="message">Special Requests</label>
        <textarea
          id="message"
          name="message"
          rows="3"
          placeholder="Any dietary needs or special occasions?"
          value={formData.message}
          onChange={handleChange}
        />
      </div>

      <button type="submit" className="btn btn--primary btn--full">
        Send Reservation
      </button>
    </form>
  );
}
