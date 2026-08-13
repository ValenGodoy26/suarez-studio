import { useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout.jsx";
import api from "../../api/axios.js";

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatTime(value) {
  return String(value || "").slice(0, 5);
}

export default function AdminBookings() {
  const [date, setDate] = useState(todayISO());
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadBookings() {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get(`/appointments/admin?date=${date}`);
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("loadBookings:", err);
      setError("No se pudieron cargar los turnos.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, [date]);

  async function updateStatus(id, status) {
    try {
      setWorkingId(id);
      setError("");
      setSuccess("");

      const { data } = await api.patch(`/appointments/${id}/status`, { status });
      setSuccess(data?.message || "Estado actualizado correctamente.");
      await loadBookings();
    } catch (err) {
      console.error("updateStatus booking:", err);
      setError(
        err?.response?.data?.message || "No se pudo actualizar el estado."
      );
    } finally {
      setWorkingId(null);
    }
  }

  async function deleteBooking(id) {
    const ok = window.confirm(
      "¿Querés eliminar este turno? El horario volverá a quedar disponible."
    );
    if (!ok) return;

    try {
      setWorkingId(id);
      setError("");
      setSuccess("");

      const { data } = await api.delete(`/appointments/${id}`);
      setSuccess(data?.message || "Turno eliminado correctamente.");
      await loadBookings();
    } catch (err) {
      console.error("deleteBooking:", err);
      setError(
        err?.response?.data?.message || "No se pudo eliminar el turno."
      );
    } finally {
      setWorkingId(null);
    }
  }

  return (
    <AdminLayout
      title="Turnos"
      subtitle="Gestioná reservas, confirmaciones, cancelaciones y limpieza de agenda."
    >
      <div className="admin-card admin-dashboard-toolbar">
        <div>
          <h3>Turnos por fecha</h3>
          <p>Seleccioná un día para ver su agenda completa.</p>
        </div>

        <div className="admin-dashboard-toolbar-actions">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button type="button" className="admin-soft-btn" onClick={loadBookings}>
            Recargar
          </button>
        </div>
      </div>

      {error ? <div className="admin-inline-error">{error}</div> : null}
      {success ? <div className="admin-inline-success">{success}</div> : null}

      <div className="admin-card admin-grid-gap-top">
        {loading ? (
          <div className="admin-empty-state">Cargando turnos...</div>
        ) : items.length ? (
          <div className="admin-list">
            {items.map((item) => (
              <div className="admin-list-item" key={item.id}>
                <div>
                  <h4>
                    {item.fullName} · {formatTime(item.startTime)} - {formatTime(item.endTime)}
                  </h4>
                  <p>
                    {item.serviceName} · {item.phone}
                  </p>
                  {item.notes ? <small>Notas: {item.notes}</small> : null}
                  <small>
                    ${Number(item.priceAtBooking || 0).toLocaleString("es-AR")}
                  </small>
                </div>

                <div className="admin-list-actions">
                  <span
                    className={`admin-status ${
                      item.status === "CONFIRMADA"
                        ? "active"
                        : item.status === "CANCELADA"
                        ? "inactive"
                        : "pending"
                    }`}
                  >
                    {item.status}
                  </span>

                  <button
                    type="button"
                    className="admin-soft-btn"
                    disabled={workingId === item.id}
                    onClick={() => updateStatus(item.id, "CONFIRMADA")}
                  >
                    Confirmar
                  </button>

                  <button
                    type="button"
                    className="admin-soft-btn"
                    disabled={workingId === item.id}
                    onClick={() => updateStatus(item.id, "PENDIENTE")}
                  >
                    Pendiente
                  </button>

                  <button
                    type="button"
                    className="admin-danger-btn"
                    disabled={workingId === item.id}
                    onClick={() => updateStatus(item.id, "CANCELADA")}
                  >
                    Cancelar
                  </button>

                  <button
                    type="button"
                    className="admin-danger-btn"
                    disabled={workingId === item.id}
                    onClick={() => deleteBooking(item.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="admin-empty-state">
            No hay turnos cargados para esta fecha.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
