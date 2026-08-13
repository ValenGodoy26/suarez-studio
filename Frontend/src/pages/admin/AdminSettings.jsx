import { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout.jsx";
import api from "../../api/axios.js";

const initialForm = {
  site_name: "Suarez Studio",
  site_tagline:
    "Cortes modernos. Estilo urbano. Una experiencia cuidada desde que entrás hasta que salís.",
  hero_badge: "Barbería urbana premium",
  hero_cta_primary: "Reservar turno",
  hero_cta_secondary: "Ver trabajos",
  address_line_1: "Av. Corrientes 1234",
  address_line_2: "Concordia, Entre Ríos",
  business_hours_week: "Lun a Vie: 10:00 - 20:00",
  business_hours_sat: "Sáb: 10:00 - 18:00",
  instagram_url: "https://www.instagram.com/nahuebarbber/",
  whatsapp_url: "https://wa.me/5490000000000",
  footer_text: "Barbería urbana premium con identidad, detalle y estilo moderno.",
};

function normalizeSettings(settings = {}) {
  return { ...initialForm, ...(settings || {}) };
}

export default function AdminSettings() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadSettings() {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const { data } = await api.get("/settings");
      setForm(normalizeSettings(data?.settings));
    } catch (err) {
      console.error("loadSettings:", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo cargar la configuración."
      );
      setForm(initialForm);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = { ...form };
      const { data } = await api.put("/settings", payload);

      setForm(normalizeSettings(data?.settings || payload));
      setSuccess(data?.message || "Configuración guardada correctamente.");
    } catch (err) {
      console.error("save settings:", err);
      setError(
        err?.response?.data?.message ||
          "No se pudo guardar la configuración."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout
      title="Configuración"
      subtitle="Editá los textos y datos básicos del sitio sin tocar código."
    >
      <div className="admin-card">
        {loading ? (
          <div className="admin-empty-state">Cargando configuración...</div>
        ) : (
          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="admin-grid admin-grid-2">
              <div className="admin-form-group">
                <label>Nombre del local</label>
                <input
                  type="text"
                  value={form.site_name}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      site_name: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Etiqueta superior del hero</label>
                <input
                  type="text"
                  value={form.hero_badge}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      hero_badge: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="admin-form-group">
              <label>Texto corto del hero</label>
              <textarea
                rows="4"
                value={form.site_tagline}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    site_tagline: e.target.value,
                  }))
                }
              />
            </div>

            <div className="admin-grid admin-grid-2">
              <div className="admin-form-group">
                <label>Texto botón principal</label>
                <input
                  type="text"
                  value={form.hero_cta_primary}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      hero_cta_primary: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Texto botón secundario</label>
                <input
                  type="text"
                  value={form.hero_cta_secondary}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      hero_cta_secondary: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="admin-grid admin-grid-2">
              <div className="admin-form-group">
                <label>Dirección línea 1</label>
                <input
                  type="text"
                  value={form.address_line_1}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      address_line_1: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Dirección línea 2</label>
                <input
                  type="text"
                  value={form.address_line_2}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      address_line_2: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="admin-grid admin-grid-2">
              <div className="admin-form-group">
                <label>Horario semanal</label>
                <input
                  type="text"
                  value={form.business_hours_week}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      business_hours_week: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Horario sábado</label>
                <input
                  type="text"
                  value={form.business_hours_sat}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      business_hours_sat: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="admin-grid admin-grid-2">
              <div className="admin-form-group">
                <label>Instagram</label>
                <input
                  type="text"
                  value={form.instagram_url}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      instagram_url: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Whatsapp</label>
                <input
                  type="text"
                  value={form.whatsapp_url}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      whatsapp_url: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="admin-form-group">
              <label>Texto del pie de página</label>
              <textarea
                rows="3"
                value={form.footer_text}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    footer_text: e.target.value,
                  }))
                }
              />
            </div>

            {error ? <div className="admin-inline-error">{error}</div> : null}
            {success ? (
              <div className="admin-inline-success">{success}</div>
            ) : null}

            <div className="admin-form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Guardando..." : "Guardar configuración"}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}