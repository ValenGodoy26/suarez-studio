import { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout.jsx";
import api from "../../api/axios.js";

const initialForm = {
  name: "",
  description: "",
  price: "",
  durationMinutes: 45,
  sortOrder: 0,
  isActive: true,
};

export default function AdminServices() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadServices() {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/services?all=1");
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("loadServices:", err);
      setError("No se pudieron cargar los servicios.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  function handleEdit(item) {
    setEditingId(item.id);
    setForm({
      name: item.name || "",
      description: item.description || "",
      price: item.price || "",
      durationMinutes: item.durationMinutes || 45,
      sortOrder: item.sortOrder || 0,
      isActive: Boolean(item.isActive),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(initialForm);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await api.put(`/services/${editingId}`, form);
      } else {
        await api.post("/services", form);
      }

      resetForm();
      await loadServices();
    } catch (err) {
      console.error("saveService:", err);
      setError(err?.response?.data?.message || "No se pudo guardar el servicio.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const ok = window.confirm("¿Querés eliminar este servicio?");
    if (!ok) return;

    try {
      await api.delete(`/services/${id}`);
      await loadServices();
    } catch (err) {
      console.error("deleteService:", err);
      setError("No se pudo eliminar el servicio.");
    }
  }

  return (
    <AdminLayout
      title="Servicios"
      subtitle="Administrá los servicios visibles en la landing."
    >
      <div className="admin-grid admin-grid-2">
        <article className="admin-card">
          <div className="admin-section-head">
            <div>
              <h3>{editingId ? "Editar servicio" : "Nuevo servicio"}</h3>
              <p>Cargá nombre, precio, duración y orden visual.</p>
            </div>
          </div>

          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="admin-form-group">
              <label>Nombre</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Ej: Corte premium"
              />
            </div>

            <div className="admin-form-group">
              <label>Descripción</label>
              <textarea
                rows="4"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Descripción del servicio"
              />
            </div>

            <div className="admin-form-row">
              <div className="admin-form-group">
                <label>Precio</label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                />
              </div>

              <div className="admin-form-group">
                <label>Duración (min)</label>
                <input
                  type="number"
                  value={form.durationMinutes}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      durationMinutes: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="admin-form-row">
              <div className="admin-form-group">
                <label>Orden</label>
                <input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, sortOrder: e.target.value }))
                  }
                />
              </div>

              <div className="admin-form-check">
                <label>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                    }
                  />
                  Activo
                </label>
              </div>
            </div>

            {error ? <div className="admin-inline-error">{error}</div> : null}

            <div className="admin-form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Guardando..." : editingId ? "Actualizar" : "Crear servicio"}
              </button>

              {editingId ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={resetForm}
                >
                  Cancelar edición
                </button>
              ) : null}
            </div>
          </form>
        </article>

        <article className="admin-card">
          <div className="admin-section-head">
            <div>
              <h3>Listado</h3>
              <p>Servicios actuales del sistema.</p>
            </div>
          </div>

          {loading ? (
            <div className="admin-empty-state">Cargando servicios...</div>
          ) : items.length ? (
            <div className="admin-list">
              {items.map((item) => (
                <div className="admin-list-item" key={item.id}>
                  <div>
                    <h4>{item.name}</h4>
                    <p>{item.description || "Sin descripción"}</p>
                    <small>
                      ${Number(item.price || 0).toLocaleString("es-AR")} ·{" "}
                      {item.durationMinutes} min · Orden {item.sortOrder}
                    </small>
                  </div>

                  <div className="admin-list-actions">
                    <span
                      className={`admin-status ${item.isActive ? "active" : "inactive"}`}
                    >
                      {item.isActive ? "Activo" : "Inactivo"}
                    </span>

                    <button
                      type="button"
                      className="admin-soft-btn"
                      onClick={() => handleEdit(item)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className="admin-danger-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-empty-state">Todavía no hay servicios.</div>
          )}
        </article>
      </div>
    </AdminLayout>
  );
}