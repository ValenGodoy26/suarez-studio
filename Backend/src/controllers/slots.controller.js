import { pool } from "../config/db.js";

function isValidIsoDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
}

function normalizeTime(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;

  const parts = raw.split(":");
  if (parts.length < 2) return null;

  const hh = String(parts[0]).padStart(2, "0");
  const mm = String(parts[1]).padStart(2, "0");
  return `${hh}:${mm}:00`;
}

function timeToMinutes(value) {
  const parts = String(value || "00:00:00").split(":");
  const hh = Number(parts[0] || 0);
  const mm = Number(parts[1] || 0);
  return hh * 60 + mm;
}

function minutesToTime(totalMinutes) {
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00`;
}

export async function listPublicSlots(req, res) {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: "La fecha es obligatoria." });
    }

    if (!isValidIsoDate(date)) {
      return res.status(400).json({ message: "La fecha indicada no es válida." });
    }

    const [rows] = await pool.query(
      `
      SELECT
        id,
        slot_date AS date,
        slot_time AS slotTime,
        start_time AS startTime,
        end_time AS endTime,
        is_booked AS isBooked
      FROM availability_slots
      WHERE slot_date = ?
        AND is_booked = 0
      ORDER BY start_time ASC, id ASC
      `,
      [date]
    );

    return res.json({
      ok: true,
      date,
      slots: rows,
    });
  } catch (error) {
    console.error("listPublicSlots:", error);
    return res.status(500).json({
      message: "Error listando horarios.",
      detail: error.message,
    });
  }
}

export async function listAdminSlots(req, res) {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: "La fecha es obligatoria." });
    }

    if (!isValidIsoDate(date)) {
      return res.status(400).json({ message: "La fecha indicada no es válida." });
    }

    const [rows] = await pool.query(
      `
      SELECT
        s.id,
        s.slot_date AS date,
        s.slot_time AS slotTime,
        s.start_time AS startTime,
        s.end_time AS endTime,
        s.is_booked AS isBooked,
        a.id AS appointmentId,
        a.full_name AS clientName,
        a.phone,
        a.service AS serviceName,
        a.status
      FROM availability_slots s
      LEFT JOIN appointments a ON a.slot_id = s.id
      WHERE s.slot_date = ?
      ORDER BY s.start_time ASC, s.id ASC
      `,
      [date]
    );

    return res.json({
      ok: true,
      date,
      slots: rows,
    });
  } catch (error) {
    console.error("listAdminSlots:", error);
    return res.status(500).json({
      message: "Error listando horarios del panel.",
      detail: error.message,
    });
  }
}

export async function generateSlots(req, res) {
  try {
    const { date, startTime, endTime, slotMinutes = 45 } = req.body;

    if (!date || !startTime || !endTime) {
      return res.status(400).json({
        message: "date, startTime y endTime son obligatorios.",
      });
    }

    if (!isValidIsoDate(date)) {
      return res.status(400).json({ message: "La fecha indicada no es válida." });
    }

    const start = normalizeTime(startTime);
    const end = normalizeTime(endTime);
    const step = Number(slotMinutes);

    if (!start || !end) {
      return res.status(400).json({ message: "Formato de hora inválido." });
    }

    if (Number.isNaN(step) || step <= 0) {
      return res.status(400).json({
        message: "La duración del turno debe ser mayor a 0.",
      });
    }

    const startMinutes = timeToMinutes(start);
    const endMinutes = timeToMinutes(end);

    if (endMinutes <= startMinutes) {
      return res.status(400).json({
        message: "La hora final debe ser mayor a la inicial.",
      });
    }

    const values = [];
    let cursor = startMinutes;

    while (cursor + step <= endMinutes) {
      const slotStart = minutesToTime(cursor);
      const slotEnd = minutesToTime(cursor + step);
      values.push([date, slotStart, slotStart, slotEnd, 0]);
      cursor += step;
    }

    if (!values.length) {
      return res.status(400).json({
        message: "No se pudieron generar horarios con esos datos.",
      });
    }

    const [result] = await pool.query(
      `
      INSERT IGNORE INTO availability_slots
      (slot_date, slot_time, start_time, end_time, is_booked)
      VALUES ?
      `,
      [values]
    );

    return res.json({
      ok: true,
      generated: result.affectedRows,
      message:
        result.affectedRows > 0
          ? "Horarios generados correctamente."
          : "No se generaron nuevos horarios porque ya existían.",
    });
  } catch (error) {
    console.error("generateSlots:", error);
    return res.status(500).json({
      message: "Error generando horarios.",
      detail: error.message,
    });
  }
}

export async function deleteSlot(req, res) {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `
      SELECT id, is_booked AS isBooked
      FROM availability_slots
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ message: "Horario no encontrado." });
    }

    if (Number(rows[0].isBooked) === 1) {
      return res.status(409).json({
        message: "No se puede eliminar un horario que ya está reservado.",
      });
    }

    await pool.query(`DELETE FROM availability_slots WHERE id = ?`, [id]);

    return res.json({
      ok: true,
      message: "Horario eliminado correctamente.",
    });
  } catch (error) {
    console.error("deleteSlot:", error);
    return res.status(500).json({
      message: "Error eliminando horario.",
      detail: error.message,
    });
  }
}
