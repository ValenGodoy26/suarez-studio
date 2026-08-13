import { useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarCheck2,
  Clock3,
  Scissors,
  Image,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";
import { setAdminToken } from "../api/axios.js";

const navItems = [
  { label: "Dashboard", path: "/admin/dashboard", icon: <LayoutDashboard size={18} /> },
  { label: "Turnos", path: "/admin/bookings", icon: <CalendarCheck2 size={18} /> },
  { label: "Horarios", path: "/admin/availability", icon: <Clock3 size={18} /> },
  { label: "Servicios", path: "/admin/services", icon: <Scissors size={18} /> },
  { label: "Galería", path: "/admin/gallery", icon: <Image size={18} /> },
  { label: "Configuración", path: "/admin/settings", icon: <Settings size={18} /> },
];

export default function AdminLayout({ title, subtitle, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem = useMemo(
    () => navItems.find((item) => item.path === location.pathname),
    [location.pathname]
  );

  const handleLogout = () => {
    setAdminToken(null);
    localStorage.removeItem("suarez_admin_user");
    navigate("/admin/login", { replace: true });
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="admin-shell">
      <div className="admin-mobile-topbar">
        <button
          type="button"
          className="admin-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Abrir navegación"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <button
          className="admin-mobile-brand"
          type="button"
          onClick={() => navigate("/admin/dashboard")}
        >
          SUAREZ STUDIO
        </button>
      </div>

      <aside className={`admin-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="admin-sidebar-top">
          <button
            className="admin-brand"
            type="button"
            onClick={() => {
              navigate("/admin/dashboard");
              closeMobile();
            }}
          >
            <span>SUAREZ STUDIO</span>
            <small>Panel admin</small>
          </button>

          <nav className="admin-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMobile}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "active" : ""}`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="admin-sidebar-bottom">
          <button
            type="button"
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {mobileOpen ? (
        <div className="admin-sidebar-backdrop" onClick={closeMobile} />
      ) : null}

      <main className="admin-main">
        <div className="admin-breadcrumbs">
          <span>Panel</span>
          <ChevronRight size={14} />
          <span>{activeItem?.label || title}</span>
        </div>

        <div className="admin-page-head">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>

        {children}
      </main>
    </div>
  );
}
