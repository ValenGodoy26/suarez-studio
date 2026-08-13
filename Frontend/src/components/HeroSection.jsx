export default function HeroSection({
  siteName = "Suarez Studio",
  heroBadge = "Barbería urbana premium",
  heroText = "Cortes modernos. Estilo urbano. Una experiencia cuidada desde que entrás hasta que salís.",
  heroCtaPrimary = "Reservar turno",
  heroCtaSecondary = "Ver trabajos",
}) {
  const [topTitle = "SUAREZ", ...restTitle] = String(
    siteName || "Suarez Studio"
  ).split(" ");
  const bottomTitle = restTitle.join(" ") || "STUDIO";

  return (
    <section className="hero" id="inicio">
      <div className="hero-bg" />
      <div className="hero-overlay" />

      <div className="container hero-center">
        <div className="hero-content-center">
          <span className="hero-kicker">{heroBadge}</span>

          <h1 className="hero-title-center">
            {topTitle}
            <br />
            <span>{bottomTitle}</span>
          </h1>

          <p className="hero-desc-center">{heroText}</p>

          <div className="hero-actions-center">
            <a href="#reserva" className="btn btn-primary">
              {heroCtaPrimary}
            </a>

            <a href="#trabajos" className="btn btn-secondary">
              {heroCtaSecondary}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}