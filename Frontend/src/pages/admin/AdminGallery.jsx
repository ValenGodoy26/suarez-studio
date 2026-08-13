import { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout.jsx";
import api, { resolveAssetUrl } from "../../api/axios.js";

const initialForm = {
  imageUrl: "",
  title: "",
  subtitle: "",
  sortOrder: 0,
  isActive: true,
};

export default function AdminGallery() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadGallery() {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/gallery?all=1");
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("loadGallery:", err);
      setError("No se pudo cargar la galería.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGallery();
  }, []);

  function handleEdit(item) {
    setEditingId(item.id);
    setForm({
      imageUrl: item.imageUrl || "",
      title: item.title || "",
      subtitle: item.subtitle || "",
      sortOrder: item.sortOrder || 0,
      isActive: Boolean(item.isActive),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(initialForm);
  }

  async function handleUpload(file) {
    if (!file) return;

    try {
      setUploading(true);
      setError("");

      const fd = new FormData();
      fd.append("image", file);

      const { data } = await api.post("/gallery/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setForm((prev) => ({ ...prev, imageUrl: data.imageUrl || "" }));
    } catch (err) {
      console.error("uploadGallery:", err);
      setError(err?.response?.data?.message || "No se pudo subir la imagen.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await api.put(`/gallery/${editingId}`, form);
      } else {
        await api.post("/gallery", form);
      }

      resetForm();
      await loadGallery();
    } catch (err) {
      console.error("saveGallery:", err);
      setError(err?.response?.data?.message || "No se pudo guardar la imagen.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const ok = window.confirm("¿Querés eliminar esta imagen?");
    if (!ok) return;

    try {
      await api.delete(`/gallery/${id}`);
      await loadGallery();
    } catch (err) {
      console.error("deleteGallery:", err);
      setError("No se pudo eliminar la imagen.");
    }
  }

  return (
    <AdminLayout
      title="Galería"
      subtitle="Subí y administrá las imágenes del carrusel público."
    >
      <div className="admin-grid admin-grid-2">
        <article className="admin-card">
          <div className="admin-section-head">
            <div>
              <h3>{editingId ? "Editar imagen" : "Nueva imagen"}</h3>
              <p>Subí la foto y controlá el orden de salida.</p>
            </div>
          </div>

          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="admin-form-group">
              <label>Subir imagen</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
              {uploading ? <small>Subiendo imagen...</small> : null}
            </div>

            <div className="admin-form-group">
              <label>URL de imagen</label>
              <input
                type="text"
                value={form.imageUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                }
                placeholder="/uploads/gallery/archivo.jpg"
              />
            </div>

            <div className="admin-form-group">
              <label>Título</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Ej: Fade moderno"
              />
            </div>

            <div className="admin-form-group">
              <label>Subtítulo</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, subtitle: e.target.value }))
                }
                placeholder="Opcional"
              />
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
                  Activa
                </label>
              </div>
            </div>

            {error ? <div className="admin-inline-error">{error}</div> : null}

            <div className="admin-form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Guardando..." : editingId ? "Actualizar" : "Crear imagen"}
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
              <p>Imágenes actuales del sistema.</p>
            </div>
          </div>

          {loading ? (
            <div className="admin-empty-state">Cargando galería...</div>
          ) : items.length ? (
            <div className="admin-gallery-list">
              {items.map((item) => (
                <div className="admin-gallery-item" key={item.id}>
                  <img
                    src={resolveAssetUrl(item.imageUrl)}
                    alt={item.title || "Imagen galería"}
                  />

                  <div className="admin-gallery-item-body">
                    <h4>{item.title || "Sin título"}</h4>
                    <p>{item.subtitle || "Sin subtítulo"}</p>
                    <small>Orden {item.sortOrder}</small>

                    <div className="admin-list-actions">
                      <span
                        className={`admin-status ${item.isActive ? "active" : "inactive"}`}
                      >
                        {item.isActive ? "Activa" : "Inactiva"}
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
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-empty-state">Todavía no hay imágenes cargadas.</div>
          )}
        </article>
      </div>
    </AdminLayout>
  );
}