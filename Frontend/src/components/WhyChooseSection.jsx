import { Star, BadgeCheck, Users, Clock3 } from "lucide-react";
import FeatureCard from "./FeatureCard.jsx";

const items = [
  {
    icon: Star,
    chip: "Estilo actual",
    title: "Estilo moderno",
    text: "Tendencias urbanas actualizadas con una ejecución prolija.",
  },
  {
    icon: BadgeCheck,
    chip: "Detalle cuidado",
    title: "Precisión",
    text: "Atención al detalle en cada corte y terminación.",
  },
  {
    icon: Users,
    chip: "Identidad propia",
    title: "Ambiente urbano",
    text: "Un espacio con identidad, cómodo y profesional.",
  },
  {
    icon: Clock3,
    chip: "Trabajo constante",
    title: "Experiencia",
    text: "Constancia, criterio estético y trabajo bien hecho.",
  },
];

export default function WhyChooseSection() {
  return (
    <section className="section why-section">
      <div className="why-noise" aria-hidden="true" />
      <div className="why-atmosphere" aria-hidden="true" />

      <div className="container why-container">
        <div className="section-head center">
          <div className="section-kicker">Por que elegirnos</div>
          <h2 className="section-title">La diferencia Suarez</h2>
          <p className="section-text">
            No solo cortamos cabello. Creamos estilos, construimos confianza y
            buscamos que cada visita se sienta realmente bien.
          </p>
        </div>

        <div className="why-grid why-grid-premium">
          {items.map((item, index) => (
            <FeatureCard
              key={item.title}
              className="why-card why-card-premium"
              icon={item.icon}
              chip={item.chip}
              title={item.title}
              text={item.text}
              delay={index * 0.08}
            />
          ))}
        </div>
      </div>
    </section>
  );
}