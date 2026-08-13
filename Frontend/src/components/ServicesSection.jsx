import { Scissors, Sparkles, Zap } from "lucide-react";
import FeatureCard from "./FeatureCard.jsx";

const iconMap = {
  Corte: Scissors,
  Barba: Sparkles,
  Combo: Zap,
};

const badgeMap = {
  Corte: "Corte urbano",
  Barba: "Detalle prolijo",
  Combo: "Experiencia completa",
};

export default function ServicesSection({ services = [] }) {
  return (
    <section id="servicios" className="section services-section">
      <div className="services-atmosphere" aria-hidden="true" />
      <div className="services-noise" aria-hidden="true" />

      <div className="container services-container">
        <div className="section-head center">
          <div className="section-kicker">Servicios</div>
          <h2 className="section-title">Lo que hacemos mejor</h2>
        </div>

        <div className="services-grid">
          {services.map((service, index) => {
            const Icon = iconMap[service.title] || Scissors;
            const badge =
              badgeMap[service.title] || "Atención personalizada";

            return (
              <FeatureCard
                key={service.id}
                className="service-card"
                icon={Icon}
                chip={badge}
                title={service.title}
                text={service.description}
                footerLabel="Desde"
                footerValue={service.price}
                delay={index * 0.08}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}