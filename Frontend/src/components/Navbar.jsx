import { useEffect, useState } from "react";
import { Menu, X, Scissors, LockKeyhole } from "lucide-react";

const links = [
  { label: "Inicio", href: "#inicio" },
  { label: "Experiencia", href: "#nosotros" },
  { label: "Servicios", href: "#servicios" },
  { label: "Trabajos", href: "#trabajos" },
];

export default function Navbar({ siteName = "Suarez Studio" }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function handleClose() {
    setOpen(false);
  }

  return (
    <header
      className={`navbar ${scrolled ? "navbar-scrolled" : "navbar-transparent"} ${open ? "navbar-open" : ""}`}
    >
      <div className="container navbar-inner">
        <a href="#inicio" className="brand" onClick={handleClose}>
          <span className="brand-icon">
            <Scissors size={16} />
          </span>

          <span className="brand-copy">
            <span className="brand-text">{siteName}</span>
          </span>
        </a>

        <nav className="nav-desktop">
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}

          <a href="#reserva" className="nav-reserva-link">
            Reserva
          </a>

          <a
            href="/admin/login"
            className="nav-admin-btn"
            aria-label="Ingresar al panel admin"
          >
            <LockKeyhole size={15} />
            <span>Admin</span>
          </a>
        </nav>

        <button
          className="mobile-menu-btn"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Abrir menú"
          type="button"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="mobile-menu">
          <div className="container mobile-menu-inner">
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={handleClose}>
                {link.label}
              </a>
            ))}

            <a
              href="#reserva"
              className="mobile-menu-secondary-link"
              onClick={handleClose}
            >
              Reserva
            </a>

            <a
              href="/admin/login"
              className="btn btn-primary btn-full"
              onClick={handleClose}
            >
              <LockKeyhole size={16} />
              Admin
            </a>
          </div>
        </div>
      )}
    </header>
  );
}