import { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout.jsx";
import api from "../../api/axios.js";
import { formatTime, todayISO } from "../../utils/dateTime.js";

export default function AdminAvailability() {
  const [date, setDate] = useState(todayISO());
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [singleSaving, setSingleSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [generateForm, setGenerateForm] = useState({
    startTime: "10:00",
    endTime: "20:00",
    slotMinutes: 45,
  });

  const [singleForm, setSingleForm] = useState({
    startTime: "10:00",
    durationMinutes: 45,
  });

  async function loadSlots() {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get(`/slots/admin?date=${date}`);
      const slotList = Array.isArray(data)
        ? data
        : Array.isArray(data?.slots)
        ? data.slots
        : [];
      setSlots(slotList);
    } catch (err) {
      console.error("load admin slots:", err);
      setError("No se pudieron cargar los horarios.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSlots();
  }, [date]);

  async function handleGenerate(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const { data } = await api.post("/slots/generate", {
        date,
        ...generateForm,
      });

      setSuccess(
        data?.message ||
          `Horarios generados. Nuevos registros: ${data?.created ?? 0}.`
      );

      await loadSlots();
    } catch (err) {
      console.error("handleGenerate:", err);
      setError(
        err?.response?.data?.message || "No se pudieron generar los horarios."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateSingle(e) {
    e.preventDefault();

    try {
      setSingleSaving(true);
      setError("");
      setSuccess("");

      const { data } = await api.post("/slots/single", {
        date,
        ...singleForm,
      });

      setSuccess(data?.message || "Horario creado correctamente.");
      await loadSlots();
    } catch (err) {
      console.error("handleCreateSingle:", err);
      setError(
        err?.response?.data?.message || "No se pudo crear el horario."
      );
    } finally {
      setSingleSaving(false);
    }
  }

  async function handleDelete(id) {
    const ok = window.confirm("¿Querés eliminar este horario?");
    if (!ok) return;

    try {
      setError("");
      setSuccess("");

      const { data } = await api.delete(`/slots/${id}`);
      setSuccess(data?.message || "Horario eliminado correctamente.");
      await loadSlots();
    } catch (err) {
      console.error("handleDelete slot:", err);
      setError(
        err?.response?.data?.message || "No se pudo eliminar el horario."
      );
    }
  }

  return (
    <AdminLayout
      title="Horarios"
      subtitle="Generá disponibilidad para que los clientes puedan reservar."
    >
      <div className="admin-grid admin-grid-2">
        <article className="admin-card">
          <div className="admin-section-head">
            <div>
              <h3>Generar horarios</h3>
              <p>Creá varios bloques de una sola vez para la fecha elegida.</p>
            </div>
          </div>

          <div className="admin-form-group">
            <label>Fecha</label>
            <input
              type="date"
              value={date}
              min={todayISO()}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <form className="admin-form" onSubmit={handleGenerate}>
            <div className="admin-form-row">
              <div className="admin-form-group">
                <label>Desde</label>
                <input
                  type="time"
                  value={generateForm.startTime}
                  onChange={(e) =>
                    setGenerateForm((prev) => ({
                      ...prev,
                      startTime: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Hasta</label>
                <input
                  type="time"
                  value={generateForm.endTime}
                  onChange={(e) =>
                    setGenerateForm((prev) => ({
                      ...prev,
                      endTime: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="admin-form-group">
              <label>Duración por turno (min)</label>
              <input
                type="number"
                min="5"
                value={generateForm.slotMinutes}
                onChange={(e) =>
                  setGenerateForm((prev) => ({
                    ...prev,
                    slotMinutes: e.target.value,
                  }))
                }
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Generando..." : "Generar horarios"}
            </button>
          </form>
        </article>

        <article className="admin-card">
          <div className="admin-section-head">
            <div>
              <h3>Agregar horario puntual</h3>
              <p>Útil para sumar un bloque extra de forma manual.</p>
            </div>
          </div>

          <form className="admin-form" onSubmit={handleCreateSingle}>
            <div className="admin-form-group">
              <label>Hora de inicio</label>
              <input
                type="time"
                value={singleForm.startTime}
                onChange={(e) =>
                  setSingleForm((prev) => ({
                    ...prev,
                    startTime: e.target.value,
                  }))
                }
              />
            </div>

            <div className="admin-form-group">
              <label>Duración (min)</label>
              <input
                type="number"
                min="5"
                value={singleForm.durationMinutes}
                onChange={(e) =>
                  setSingleForm((prev) => ({
                    ...prev,
                    durationMinutes: e.target.value,
                  }))
                }
              />
            </div>

            <button
              type="submit"
              className="btn btn-secondary"
              disabled={singleSaving}
            >
              {singleSaving ? "Creando..." : "Agregar horario"}
            </button>
          </form>
        </article>
      </div>

      {error ? <div className="admin-inline-error">{error}</div> : null}
      {success ? <div className="admin-inline-success">{success}</div> : null}

      <div className="admin-card admin-grid-gap-top">
        <div className="admin-section-head">
          <div>
            <h3>Horarios del día</h3>
            <p>Podés eliminar los no reservados y mantener los ocupados.</p>
          </div>
        </div>

        {loading ? (
          <div className="admin-empty-state">Cargando horarios...</div>
        ) : slots.length ? (
          <div className="admin-list">
            {slots.map((slot) => (
              <div className="admin-list-item" key={slot.id}>
                <div>
                  <h4>
                    {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                  </h4>

                  {Number(slot.isBooked) === 1 ? (
                    <>
                      <p>
                        Reservado por {slot.clientName || "cliente"} · {slot.serviceName || "servicio"}
                      </p>
                      <small>{slot.phone || "Sin teléfono"}</small>
                    </>
                  ) : (
                    <p>Disponible para reservas web.</p>
                  )}
                </div>

                <div className="admin-list-actions">
                  <span
                    className={`admin-status ${
                      Number(slot.isBooked) === 1 ? "pending" : "active"
                    }`}
                  >
                    {Number(slot.isBooked) === 1 ? "Reservado" : "Disponible"}
                  </span>

                  {Number(slot.isBooked) !== 1 ? (
                    <button
                      type="button"
                      className="admin-danger-btn"
                      onClick={() => handleDelete(slot.id)}
                    >
                      Eliminar
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="admin-empty-state">
            No hay horarios cargados para esta fecha.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
