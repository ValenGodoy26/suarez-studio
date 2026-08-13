import { motion } from "framer-motion";

export default function AboutSection() {
  return (
    <section id="nosotros" className="section about-section">
      <div className="about-section-overlay" />

      <div className="container about-grid">
        <motion.div
          className="about-visual"
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
        >
          <div className="about-frame">
            <div className="about-image-card about-image-real">
              <img
                src="/banner.png"
                alt="Barberos de Suarez Studio"
                className="about-real-photo"
              />
              <div className="about-image-shadow" />
              <div className="about-image-badge">
                <span>SUAREZ</span>
                <span>STUDIO</span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="about-copy"
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
        >
          <div className="section-kicker">Sobre nosotros</div>

          <h2 className="section-title">
            Más que un corte,
            <br />
            <span>una experiencia</span>
          </h2>

          <p>
            En Suarez Studio combinamos técnica, estilo y pasión por el detalle.
            Cada corte está pensado para resaltar tu personalidad y mantener una
            estética moderna.
          </p>

          <p>
            Nuestro equipo de barberos profesionales está capacitado en las
            últimas tendencias urbanas y técnicas clásicas, garantizando
            resultados impecables.
          </p>

          <p>
            Creamos un espacio donde el estilo callejero se encuentra con la
            elegancia, ofreciendo una experiencia premium en cada visita.
          </p>
        </motion.div>
      </div>
    </section>
  );
}