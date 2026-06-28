import { galleryItems } from '../data/galleryData';
import { useScrollReveal } from '../hooks/useScrollReveal';

export default function Gallery() {
  const headerRef = useScrollReveal();

  return (
    <section className="gallery section" id="gallery">
      <div className="container">
        <div className="section__header section__header--light" ref={headerRef}>
          <span className="section__label">Gallery</span>
          <h2 className="section__title">A Glimpse Inside</h2>
          <p className="section__desc">
            Warm interiors, artisan craft, and moments worth savoring.
          </p>
        </div>

        <div className="gallery__grid">
          {galleryItems.map((item) => (
            <GalleryItem key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

function GalleryItem({ item }) {
  const itemRef = useScrollReveal();

  return (
    <div className={`gallery__item ${item.className}`.trim()} ref={itemRef}>
      <img src={item.src} alt={item.alt} />
      <div className="gallery__overlay">
        <span>{item.label}</span>
      </div>
    </div>
  );
}
