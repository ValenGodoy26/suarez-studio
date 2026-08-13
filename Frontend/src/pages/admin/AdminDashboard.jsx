import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../components/AdminLayout.jsx";
import {
  CalendarDays,
  CircleDollarSign,
  Clock3,
  RefreshCw,
  Scissors,
  Image,
  CheckCircle2,
  CalendarRange,
} from "lucide-react";
import api from "../../api/axios.js";
import { formatDate, formatTime, todayISO } from "../../utils/dateTime.js";

export default function AdminDashboard() {
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [dashboard, setDashboard] = useState({
    date: todayISO(),
    kpis: {
      total: 0,
      confirmed: 0,
      pending: 0,
      cancelled: 0,
      revenue: 0,
      totalServices: 0,
      totalGallery: 0,
      totalSlots: 0,
      freeSlots: 0,
      bookedSlots: 0,
    },
    hourlyStats: [],
    appointments: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchDashboard() {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get(`/admin/dashboard?date=${selectedDate}`);

      setDashboard({
        date: data?.date || selectedDate,
        kpis: {
          total: Number(data?.kpis?.total || 0),
          confirmed: Number(data?.kpis?.confirmed || 0),
          pending: Number(data?.kpis?.pending || 0),
          cancelled: Number(data?.kpis?.cancelled || 0),
          revenue: Number(data?.kpis?.revenue || 0),
          totalServices: Number(data?.kpis?.totalServices || 0),
          totalGallery: Number(data?.kpis?.totalGallery || 0),
          totalSlots: Number(data?.kpis?.totalSlots || 0),
          freeSlots: Number(data?.kpis?.freeSlots || 0),
          bookedSlots: Number(data?.kpis?.bookedSlots || 0),
        },
        hourlyStats: Array.isArray(data?.hourlyStats) ? data.hourlyStats : [],
        appointments: Array.isArray(data?.appointments) ? data.appointments : [],
      });
    } catch (err) {
      console.error("Error dashboard:", err);
      setError(err?.response?.data?.message || "No se pudo cargar el dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboard();
  }, [selectedDate]);

  const occupancyPercent = useMemo(() => {
    const { totalSlots, bookedSlots } = dashboard.kpis;
    if (!totalSlots) return 0;
    return Math.round((bookedSlots / totalSlots) * 100);
  }, [dashboard.kpis]);

  const maxHourValue = useMemo(() => {
    return Math.max(...dashboard.hourlyStats.map((item) => item.total), 1);
  }, [dashboard.hourlyStats]);

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Resumen general del panel de gestión."
    >
      <div className="admin-card admin-dashboard-toolbar">
        <div>
          <h3>Vista del día</h3>
          <p>Consultá métricas y agenda para una fecha específica.</p>
        </div>

        <div className="admin-dashboard-toolbar-actions">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />

          <button type="button" className="admin-soft-btn" onClick={fetchDashboard}>
            <RefreshCw size={16} />
            Recargar
          </button>
        </div>
      </div>

      {error ? <div className="admin-inline-error">{error}</div> : null}

      <div className="admin-grid admin-grid-4">
        <article className="admin-card stat-card">
          <span className="admin-card-label">Reservas del día</span>
          <strong>{dashboard.kpis.total}</strong>
          <p>Total de turnos cargados para {formatDate(dashboard.date)}.</p>
        </article>

        <article className="admin-card stat-card">
          <span className="admin-card-label">Confirmados</span>
          <strong>{dashboard.kpis.confirmed}</strong>
          <p>Turnos confirmados y listos para atender.</p>
        </article>

        <article className="admin-card stat-card">
          <span className="admin-card-label">Pendientes</span>
          <strong>{dashboard.kpis.pending}</strong>
          <p>Reservas esperando revisión del barbero.</p>
        </article>

        <article className="admin-card stat-card">
          <span className="admin-card-label">Ingresos</span>
          <strong>${dashboard.kpis.revenue.toLocaleString("es-AR")}</strong>
          <p>Suma de turnos confirmados para la fecha elegida.</p>
        </article>
      </div>

      <div className="admin-grid admin-grid-2 admin-grid-gap-top">
        <article className="admin-card">
          <div className="admin-section-head">
            <div>
              <h3>Agenda del día</h3>
              <p>Turnos ordenados por horario.</p>
            </div>
          </div>

          {loading ? (
            <div className="admin-empty-state">Cargando agenda...</div>
          ) : dashboard.appointments.length ? (
            <div className="admin-dashboard-list">
              {dashboard.appointments.map((appointment) => (
                <div key={appointment.id} className="admin-dashboard-item">
                  <div className="admin-dashboard-item-time">
                    <Clock3 size={16} />
                    <span>{formatTime(appointment.startTime)}</span>
                  </div>

                  <div className="admin-dashboard-item-main">
                    <h4>{appointment.fullName}</h4>
                    <p>
                      {appointment.serviceText} · {appointment.phone}
                    </p>
                  </div>

                  <div className="admin-dashboard-item-side">
                    <span
                      className={`admin-status ${
                        appointment.status === "CONFIRMADA"
                          ? "active"
                          : appointment.status === "CANCELADA"
                          ? "inactive"
                          : "pending"
                      }`}
                    >
                      {appointment.status}
                    </span>

                    <strong>
                      ${Number(appointment.priceAtBooking || 0).toLocaleString("es-AR")}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-empty-state">
              Todavía no hay reservas cargadas para esta fecha.
            </div>
          )}
        </article>

        <div className="admin-stacked-grid">
          <article className="admin-card">
            <div className="admin-section-head">
              <div>
                <h3>Resumen rápido</h3>
                <p>Estado general del panel.</p>
              </div>
            </div>

            <div className="admin-dashboard-summary">
              <div className="admin-dashboard-summary-item">
                <CalendarDays size={18} />
                <div>
                  <span>Fecha consultada</span>
                  <strong>{formatDate(dashboard.date)}</strong>
                </div>
              </div>

              <div className="admin-dashboard-summary-item">
                <CheckCircle2 size={18} />
                <div>
                  <span>Disponibilidad ocupada</span>
                  <strong>{occupancyPercent}%</strong>
                </div>
              </div>

              <div className="admin-dashboard-summary-item">
                <Scissors size={18} />
                <div>
                  <span>Servicios activos</span>
                  <strong>{dashboard.kpis.totalServices}</strong>
                </div>
              </div>

              <div className="admin-dashboard-summary-item">
                <Image size={18} />
                <div>
                  <span>Fotos activas</span>
                  <strong>{dashboard.kpis.totalGallery}</strong>
                </div>
              </div>
            </div>
          </article>

          <article className="admin-card">
            <div className="admin-section-head">
              <div>
                <h3>Actividad por horario</h3>
                <p>Visual rápido de la agenda cargada.</p>
              </div>
            </div>

            {dashboard.hourlyStats.length ? (
              <div className="admin-bars-list">
                {dashboard.hourlyStats.map((item) => (
                  <div className="admin-bar-row" key={item.label}>
                    <div className="admin-bar-meta">
                      <span>{item.label}</span>
                      <strong>{item.total}</strong>
                    </div>
                    <div className="admin-bar-track">
                      <div
                        className="admin-bar-fill"
                        style={{ width: `${Math.max((item.total / maxHourValue) * 100, 8)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="admin-empty-state">
                Todavía no hay horarios suficientes para mostrar un gráfico.
              </div>
            )}
          </article>
        </div>
      </div>

      <div className="admin-grid admin-grid-4 admin-grid-gap-top">
        <article className="admin-card mini-kpi-card">
          <CalendarRange size={18} />
          <div>
            <span>Total de slots</span>
            <strong>{dashboard.kpis.totalSlots}</strong>
          </div>
        </article>

        <article className="admin-card mini-kpi-card">
          <CheckCircle2 size={18} />
          <div>
            <span>Slots reservados</span>
            <strong>{dashboard.kpis.bookedSlots}</strong>
          </div>
        </article>

        <article className="admin-card mini-kpi-card">
          <Clock3 size={18} />
          <div>
            <span>Slots libres</span>
            <strong>{dashboard.kpis.freeSlots}</strong>
          </div>
        </article>

        <article className="admin-card mini-kpi-card">
          <CircleDollarSign size={18} />
          <div>
            <span>Cancelados</span>
            <strong>{dashboard.kpis.cancelled}</strong>
          </div>
        </article>
      </div>
    </AdminLayout>
  );
}
