import { Camera, ArrowUpRight } from "lucide-react";

export default function Footer({
  siteName = "Suarez Studio",
  footerText = "Barbería urbana premium con identidad, detalle y estilo moderno.",
  addressLine2 = "Concordia, Entre Ríos",
  businessHoursWeek = "Lun a Vie: 10:00 - 20:00",
  businessHoursSat = "Sáb: 10:00 - 18:00",
  instagramUrl = "https://www.instagram.com/nahuebarbber/",
}) {
  return (
    <footer className="footer">
      <div className="footer-noise" />
      <div className="footer-glow" />

      <div className="container footer-shell">
        <div className="footer-top">
          <div className="footer-brand-block">
            <span className="footer-kicker">{siteName}</span>
            <h3>{siteName}</h3>
            <p>{footerText}</p>

            <div className="footer-badges">
              <span>Reserva online</span>
              <span>Corte y barba</span>
              <span>Estilo urbano</span>
            </div>
          </div>

          <div className="footer-right">
            <nav className="footer-nav" aria-label="Navegación del footer">
              <a href="#inicio">Inicio</a>
              <a href="#nosotros">Experiencia</a>
              <a href="#servicios">Servicios</a>
              <a href="#trabajos">Trabajos</a>
              <a href="#reserva">Reserva</a>
            </nav>

            <div className="footer-meta">
              <span>{addressLine2}</span>
              <span>{businessHoursWeek}</span>
              <span>{businessHoursSat}</span>
            </div>

            <a
              href={instagramUrl || "https://www.instagram.com/nahuebarbber/"}
              target="_blank"
              rel="noreferrer"
              className="footer-social"
            >
              <Camera size={16} />
              <span>Instagram</span>
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {siteName}. Diseñado por @gammastudio.web
          </span>
        </div>
      </div>
    </footer>
  );
}