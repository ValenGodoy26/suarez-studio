import { pool } from "../config/db.js";

function normalizeText(value = "") {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim();
}

function onlyDigits(value = "") {
  return String(value || "").replace(/\D/g, "");
}

function isPositiveInteger(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0;
}

function isValidIsoDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
}

function todayIsoLocal() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function validateAppointmentPayload(payload = {}) {
  const fullName = normalizeText(payload.fullName);
  const phone = normalizeText(payload.phone);
  const notes = normalizeText(payload.notes || "");
  const date = String(payload.date || "").trim();
  const serviceId = Number(payload.serviceId);
  const slotId = Number(payload.slotId);

  if (!fullName || !phone || !serviceId || !slotId) {
    return {
      ok: false,
      message: "Nombre, teléfono, servicio y horario son obligatorios.",
    };
  }

  if (fullName.length < 2 || fullName.length > 80) {
    return {
      ok: false,
      message: "El nombre debe tener entre 2 y 80 caracteres.",
    };
  }

  const phoneDigits = onlyDigits(phone);
  if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    return {
      ok: false,
      message: "Ingresá un teléfono válido de entre 8 y 15 dígitos.",
    };
  }

  if (!isPositiveInteger(serviceId) || !isPositiveInteger(slotId)) {
    return {
      ok: false,
      message: "El servicio y el horario seleccionados no son válidos.",
    };
  }

  if (date && !isValidIsoDate(date)) {
    return {
      ok: false,
      message: "La fecha seleccionada no es válida.",
    };
  }

  if (date && date < todayIsoLocal()) {
    return {
      ok: false,
      message: "No se pueden reservar turnos en fechas pasadas.",
    };
  }

  if (notes.length > 280) {
    return {
      ok: false,
      message: "Las notas no pueden superar los 280 caracteres.",
    };
  }

  return {
    ok: true,
    value: {
      fullName,
      phone,
      phoneDigits,
      notes,
      date,
      serviceId,
      slotId,
    },
  };
}

export async function createAppointment(req, res) {
  const connection = await pool.getConnection();

  try {
    const validation = validateAppointmentPayload(req.body || {});
    if (!validation.ok) {
      return res.status(400).json({ message: validation.message });
    }

    const { fullName, phone, notes, date, serviceId, slotId } = validation.value;

    await connection.beginTransaction();

    const [serviceRows] = await connection.query(
      `
      SELECT id, name, price, is_active AS isActive
      FROM services
      WHERE id = ?
      LIMIT 1
      `,
      [serviceId]
    );

    if (!serviceRows.length || Number(serviceRows[0].isActive) !== 1) {
      await connection.rollback();
      return res.status(404).json({
        message: "Servicio no encontrado o inactivo.",
      });
    }

    const service = serviceRows[0];

    const [slotRows] = await connection.query(
      `
      SELECT
        id,
        slot_date AS date,
        start_time AS startTime,
        end_time AS endTime,
        is_booked AS isBooked
      FROM availability_slots
      WHERE id = ?
      FOR UPDATE
      `,
      [slotId]
    );

    if (!slotRows.length) {
      await connection.rollback();
      return res.status(404).json({ message: "Horario no encontrado." });
    }

    const slot = slotRows[0];

    if (date && String(slot.date) !== date) {
      await connection.rollback();
      return res.status(400).json({
        message: "El horario seleccionado no corresponde a la fecha elegida.",
      });
    }

    if (String(slot.date) < todayIsoLocal()) {
      await connection.rollback();
      return res.status(400).json({
        message: "No se pueden reservar horarios en fechas pasadas.",
      });
    }

    if (Number(slot.isBooked) === 1) {
      await connection.rollback();
      return res.status(409).json({
        message: "Ese horario ya fue reservado. Elegí otro disponible.",
      });
    }

    const [insertResult] = await connection.query(
      `
      INSERT INTO appointments
      (full_name, phone, service, notes, slot_id, status, price_at_booking)
      VALUES (?, ?, ?, ?, ?, 'PENDIENTE', ?)
      `,
      [
        fullName,
        phone,
        service.name,
        notes || null,
        slotId,
        Number(service.price || 0),
      ]
    );

    await connection.query(
      `
      UPDATE availability_slots
      SET is_booked = 1
      WHERE id = ?
      `,
      [slotId]
    );

    await connection.commit();

    return res.status(201).json({
      ok: true,
      appointmentId: insertResult.insertId,
      message: "Turno reservado correctamente.",
      appointment: {
        id: insertResult.insertId,
        fullName,
        phone,
        serviceName: service.name,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("createAppointment:", error);
    return res.status(500).json({
      message: "Error creando turno.",
      detail: error.message,
    });
  } finally {
    connection.release();
  }
}

export async function listAdminAppointments(req, res) {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: "La fecha es obligatoria." });
    }

    const [rows] = await pool.query(
      `
      SELECT
        a.id,
        a.full_name AS fullName,
        a.phone,
        a.service AS serviceName,
        a.notes,
        a.status,
        a.price_at_booking AS priceAtBooking,
        a.created_at AS createdAt,
        s.slot_date AS date,
        s.start_time AS startTime,
        s.end_time AS endTime,
        s.id AS slotId
      FROM appointments a
      JOIN availability_slots s ON s.id = a.slot_id
      WHERE s.slot_date = ?
      ORDER BY s.start_time ASC, a.id ASC
      `,
      [date]
    );

    return res.json(rows);
  } catch (error) {
    console.error("listAdminAppointments:", error);
    return res.status(500).json({
      message: "Error listando turnos.",
      detail: error.message,
    });
  }
}

export async function updateAppointmentStatus(req, res) {
  const connection = await pool.getConnection();

  try {
    const { id } = req.params;
    const nextStatus = String(req.body?.status || "").toUpperCase();
    const validStatuses = ["PENDIENTE", "CONFIRMADA", "CANCELADA"];

    if (!validStatuses.includes(nextStatus)) {
      return res.status(400).json({ message: "Estado inválido." });
    }

    await connection.beginTransaction();

    const [rows] = await connection.query(
      `
      SELECT id, slot_id AS slotId, status
      FROM appointments
      WHERE id = ?
      FOR UPDATE
      `,
      [id]
    );

    if (!rows.length) {
      await connection.rollback();
      return res.status(404).json({ message: "Turno no encontrado." });
    }

    const appointment = rows[0];
    const previousStatus = String(appointment.status || "").toUpperCase();

    await connection.query(
      `
      UPDATE appointments
      SET status = ?
      WHERE id = ?
      `,
      [nextStatus, id]
    );

    if (nextStatus === "CANCELADA") {
      await connection.query(
        `
        UPDATE availability_slots
        SET is_booked = 0
        WHERE id = ?
        `,
        [appointment.slotId]
      );
    }

    if (previousStatus === "CANCELADA" && nextStatus !== "CANCELADA") {
      await connection.query(
        `
        UPDATE availability_slots
        SET is_booked = 1
        WHERE id = ?
        `,
        [appointment.slotId]
      );
    }

    await connection.commit();

    return res.json({
      ok: true,
      message: "Estado actualizado correctamente.",
    });
  } catch (error) {
    await connection.rollback();
    console.error("updateAppointmentStatus:", error);
    return res.status(500).json({
      message: "Error actualizando turno.",
      detail: error.message,
    });
  } finally {
    connection.release();
  }
}

export async function deleteAppointment(req, res) {
  const connection = await pool.getConnection();

  try {
    const { id } = req.params;

    await connection.beginTransaction();

    const [rows] = await connection.query(
      `
      SELECT id, slot_id AS slotId
      FROM appointments
      WHERE id = ?
      FOR UPDATE
      `,
      [id]
    );

    if (!rows.length) {
      await connection.rollback();
      return res.status(404).json({ message: "Turno no encontrado." });
    }

    const appointment = rows[0];

    await connection.query(`DELETE FROM appointments WHERE id = ?`, [id]);

    await connection.query(
      `
      UPDATE availability_slots
      SET is_booked = 0
      WHERE id = ?
      `,
      [appointment.slotId]
    );

    await connection.commit();

    return res.json({
      ok: true,
      message: "Turno eliminado y horario liberado correctamente.",
    });
  } catch (error) {
    await connection.rollback();
    console.error("deleteAppointment:", error);
    return res.status(500).json({
      message: "Error eliminando turno.",
      detail: error.message,
    });
  } finally {
    connection.release();
  }
}
