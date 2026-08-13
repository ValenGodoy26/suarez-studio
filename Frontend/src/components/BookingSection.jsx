import { useEffect, useMemo, useState } from "react";
import api from "../api/axios.js";
import { formatTime, todayISO } from "../utils/dateTime.js";

function formatPrice(value) {
  return `$${Number(value || 0).toLocaleString("es-AR")}`;
}


function normalizePhone(value) {
  return value.replace(/[^\d+\s()-]/g, "").slice(0, 24);
}

function normalizeName(value) {
  return value.replace(/\s+/g, " ").slice(0, 80);
}

function normalizeNotes(value) {
  return value.slice(0, 280);
}

function countPhoneDigits(value) {
  return String(value || "").replace(/\D/g, "").length;
}

export default function BookingSection({
  services = [],
  addressLine1 = "Av. Corrientes 1234",
  addressLine2 = "Concordia, Entre Ríos",
  businessHoursWeek = "Lun a Vie: 10:00 - 20:00",
  businessHoursSat = "Sáb: 10:00 - 18:00",
}) {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    date: todayISO(),
    serviceId: "",
    slotId: "",
    notes: "",
  });

  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [slotsMessage, setSlotsMessage] = useState("");

  const selectedService = useMemo(
    () => services.find((item) => Number(item.id) === Number(form.serviceId)),
    [services, form.serviceId]
  );

  const phoneDigits = countPhoneDigits(form.phone);
  const fullNameTrimmed = form.fullName.trim();
  const notesLength = form.notes.length;

  const formIsValid =
    fullNameTrimmed.length >= 2 &&
    phoneDigits >= 8 &&
    phoneDigits <= 15 &&
    !!form.serviceId &&
    !!form.slotId &&
    !!form.date;

  async function loadSlots(date) {
    if (!date) {
      setSlots([]);
      setSlotsMessage("Elegí una fecha para ver los horarios disponibles.");
      return;
    }

    try {
      setLoadingSlots(true);
      setError("");
      setSlotsMessage("");

      const { data } = await api.get(`/slots?date=${date}`);
      const slotList = Array.isArray(data)
        ? data
        : Array.isArray(data?.slots)
        ? data.slots
        : [];

      setSlots(slotList);

      if (!slotList.length) {
        setSlotsMessage(
          "No hay turnos disponibles para esta fecha. Probá con otro día."
        );
      }
    } catch (err) {
      console.error("loadSlots:", err);
      setSlots([]);
      setSlotsMessage("No se pudieron cargar los horarios para esta fecha.");
    } finally {
      setLoadingSlots(false);
    }
  }

  useEffect(() => {
    loadSlots(form.date);
  }, [form.date]);

  useEffect(() => {
    setForm((prev) => ({ ...prev, slotId: "" }));
    setSuccess("");
    setError("");
  }, [form.date, form.serviceId]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!formIsValid) {
      setError(
        "Completá correctamente nombre, teléfono, servicio y horario antes de reservar."
      );
      return;
    }

    try {
      setBooking(true);
      setError("");
      setSuccess("");

      const { data } = await api.post("/appointments", {
        fullName: fullNameTrimmed,
        phone: form.phone.trim(),
        date: form.date,
        serviceId: Number(form.serviceId),
        slotId: Number(form.slotId),
        notes: form.notes.trim(),
      });

      setSuccess(data?.message || "Tu turno fue reservado correctamente.");
      setForm((prev) => ({
        ...prev,
        fullName: "",
        phone: "",
        slotId: "",
        notes: "",
      }));

      await loadSlots(form.date);
    } catch (err) {
      console.error("handleSubmit booking:", err);
      setError(
        err?.response?.data?.message || "No se pudo reservar el turno."
      );
      await loadSlots(form.date);
    } finally {
      setBooking(false);
    }
  }

  const slotSelectPlaceholder = loadingSlots
    ? "Cargando horarios..."
    : slots.length
    ? "Seleccionar horario"
    : "Sin horarios disponibles";

  return (
    <section id="reserva" className="section booking-section">
      <div className="container">
        <div className="booking-card booking-form-card">
          <div className="section-kicker center-kicker">Reserva</div>

          <h2 className="section-title booking-title">
            Reservá tu turno
            <br />
            <span>ahora</span>
          </h2>

          <p className="booking-text">
            Elegí tu servicio, seleccioná un horario disponible y dejá tu reserva
            cargada en segundos.
          </p>

          {selectedService ? (
            <div className="booking-inline-meta booking-inline-meta-selected">
              <span className="booking-meta-pill booking-meta-pill-accent">
                {selectedService.name} · {formatPrice(selectedService.price)}
              </span>
            </div>
          ) : null}

          <form className="booking-form" onSubmit={handleSubmit} noValidate>
            <div className="booking-form-grid">
              <div className="booking-field">
                <label>Nombre</label>
                <input
                  type="text"
                  placeholder="Tu nombre"
                  value={form.fullName}
                  maxLength={80}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      fullName: normalizeName(e.target.value),
                    }))
                  }
                />
                {form.fullName && fullNameTrimmed.length < 2 ? (
                  <small className="booking-field-hint">
                    Ingresá al menos 2 caracteres.
                  </small>
                ) : null}
              </div>

              <div className="booking-field">
                <label>Teléfono</label>
                <input
                  type="tel"
                  placeholder="Ej: 345 555 1234"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      phone: normalizePhone(e.target.value),
                    }))
                  }
                />
                {form.phone && (phoneDigits < 8 || phoneDigits > 15) ? (
                  <small className="booking-field-hint">
                    Ingresá un número válido de entre 8 y 15 dígitos.
                  </small>
                ) : null}
              </div>

              <div className="booking-field">
                <label>Fecha</label>
                <input
                  type="date"
                  min={todayISO()}
                  value={form.date}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, date: e.target.value }))
                  }
                />
              </div>

              <div className="booking-field">
                <label>Servicio</label>
                <select
                  value={form.serviceId}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      serviceId: e.target.value,
                    }))
                  }
                >
                  <option value="">Seleccionar servicio</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="booking-field">
                <label>Precio</label>
                <input
                  type="text"
                  readOnly
                  value={selectedService ? formatPrice(selectedService.price) : ""}
                  placeholder="Precio"
                />
              </div>

              <div className="booking-field">
                <label>Horario</label>
                <select
                  value={form.slotId}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      slotId: e.target.value,
                    }))
                  }
                  disabled={!form.date || loadingSlots || !slots.length}
                >
                  <option value="">{slotSelectPlaceholder}</option>

                  {slots.map((slot) => (
                    <option key={slot.id} value={slot.id}>
                      {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                    </option>
                  ))}
                </select>
                {slotsMessage ? (
                  <small className="booking-field-hint">{slotsMessage}</small>
                ) : !loadingSlots && slots.length ? (
                  <small className="booking-field-hint">
                    Elegí uno de los horarios libres para {addressLine2}.
                  </small>
                ) : null}
              </div>
            </div>

            <div className="booking-field booking-field-full">
              <label>Notas</label>
              <textarea
                rows="4"
                placeholder="Opcional"
                value={form.notes}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    notes: normalizeNotes(e.target.value),
                  }))
                }
              />
              <small className="booking-field-hint booking-field-hint-end">
                {notesLength}/280
              </small>
            </div>

            {error ? <div className="booking-message error">{error}</div> : null}
            {success ? (
              <div className="booking-message success">{success}</div>
            ) : null}

            <button
              type="submit"
              className="btn btn-primary btn-booking-submit"
              disabled={booking || !formIsValid}
            >
              {booking ? "Reservando..." : "Confirmar reserva"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
