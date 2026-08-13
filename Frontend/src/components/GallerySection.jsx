import { motion } from "framer-motion";

export default function GallerySection({ items = [] }) {
  if (!Array.isArray(items) || items.length === 0) return null;

  const marqueeItems = [...items, ...items];

  return (
    <section id="trabajos" className="section gallery-section">
      <div className="gallery-noise" aria-hidden="true" />

      <div className="container gallery-container">
        <div className="section-head center">
          <div className="section-kicker">Galeria</div>
          <h2 className="section-title">Nuestros trabajos</h2>
        </div>

        <motion.div
          className="gallery-carousel-shell"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.5 }}
        >
          <div className="gallery-edge gallery-edge-left" aria-hidden="true" />
          <div className="gallery-edge gallery-edge-right" aria-hidden="true" />

          <div
            className="gallery-marquee"
            style={{ "--gallery-item-count": items.length }}
          >
            <div className="gallery-track" aria-label="Carrusel de trabajos">
              {marqueeItems.map((item, index) => (
                <article
                  key={`${item.id ?? item.imageUrl ?? item.image ?? "work"}-${index}`}
                  className={`gallery-card gallery-card-carousel ${
                    index % items.length === 0 ? "gallery-card-first" : ""
                  }`}
                >
                  <div className="gallery-card-media">
                    <img
                      src={item.imageUrl || item.image}
                      alt={item.alt || item.title || "Trabajo Suarez Studio"}
                      loading="lazy"
                    />
                  </div>

                  <div className="gallery-overlay">
                    <div className="gallery-overlay-content">
                      <strong>{item.title || item.alt || "Trabajo Suarez Studio"}</strong>
                      <span>{item.subtitle || "Suarez Studio"}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="gallery-mobile-scroll" aria-label="Galería deslizable">
            {items.map((item, index) => (
              <article
                key={`${item.id ?? item.imageUrl ?? item.image ?? "mobile-work"}-${index}`}
                className={`gallery-card gallery-card-carousel ${
                  index === 0 ? "gallery-card-first" : ""
                }`}
              >
                <div className="gallery-card-media">
                  <img
                    src={item.imageUrl || item.image}
                    alt={item.alt || item.title || "Trabajo Suarez Studio"}
                    loading="lazy"
                  />
                </div>

                <div className="gallery-overlay">
                  <div className="gallery-overlay-content">
                    <strong>{item.title || item.alt || "Trabajo Suarez Studio"}</strong>
                    <span>{item.subtitle || "Suarez Studio"}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
