import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole, UserRound } from "lucide-react";
import api, { setAdminToken } from "../../api/axios.js";

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sessionMessage = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get("expired") === "1"
      ? "Tu sesión venció. Volvé a iniciar sesión para seguir usando el panel."
      : "";
  }, [location.search]);

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const { data } = await api.post("/auth/login", form);

      if (!data?.token) {
        setError("No se recibió el token del servidor.");
        return;
      }

      setAdminToken(data.token);
      localStorage.setItem("suarez_admin_user", JSON.stringify(data.admin || {}));

      const params = new URLSearchParams(location.search);
      const next = params.get("next");
      navigate(next || "/admin/dashboard", { replace: true });
    } catch (err) {
      console.error("Error login:", err);
      setError(err?.response?.data?.message || "No se pudo iniciar sesión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-badge">Panel administrador</div>
        <h1>Ingresar</h1>
        <p>
          Accedé al panel de Suarez Studio para gestionar servicios, galería y
          la base del negocio.
        </p>

        {sessionMessage ? (
          <div className="admin-inline-success">{sessionMessage}</div>
        ) : null}

        <form className="admin-login-form" onSubmit={handleSubmit}>
          <div className="admin-field">
            <label>Usuario</label>
            <div className="admin-input-wrap">
              <UserRound size={18} />
              <input
                type="text"
                placeholder="Ingresá tu usuario"
                value={form.username}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, username: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="admin-field">
            <label>Contraseña</label>
            <div className="admin-input-wrap">
              <LockKeyhole size={18} />
              <input
                type="password"
                placeholder="Ingresá tu contraseña"
                value={form.password}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, password: e.target.value }))
                }
              />
            </div>
          </div>

          {error ? <div className="admin-inline-error">{error}</div> : null}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Ingresando..." : "Entrar al panel"}
          </button>
        </form>
      </div>
    </main>
  );
}
