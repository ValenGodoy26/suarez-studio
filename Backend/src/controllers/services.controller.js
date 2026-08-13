import { pool } from "../config/db.js";

export async function listServices(req, res) {
  try {
    const showAll = req.query.all === "1";

    let sql = `
      SELECT
        id,
        name,
        description,
        price,
        duration_minutes AS durationMinutes,
        is_active AS isActive,
        sort_order AS sortOrder,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM services
    `;

    if (!showAll) {
      sql += ` WHERE is_active = 1 `;
    }

    sql += ` ORDER BY sort_order ASC, id ASC `;

    const [rows] = await pool.query(sql);
    return res.json(rows);
  } catch (error) {
    console.error("listServices:", error);
    return res.status(500).json({
      message: "Error listando servicios.",
      detail: error.message,
    });
  }
}

export async function createService(req, res) {
  try {
    const {
      name,
      description = "",
      price = 0,
      durationMinutes = 45,
      sortOrder = 0,
      isActive = 1,
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ message: "El nombre es obligatorio." });
    }

    const [result] = await pool.query(
      `
      INSERT INTO services (name, description, price, duration_minutes, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        name.trim(),
        description?.trim() || null,
        Number(price || 0),
        Number(durationMinutes || 45),
        Number(sortOrder || 0),
        isActive ? 1 : 0,
      ]
    );

    return res.status(201).json({ ok: true, id: result.insertId });
  } catch (error) {
    console.error("createService:", error);
    return res.status(500).json({
      message: "Error creando servicio.",
      detail: error.message,
    });
  }
}

export async function updateService(req, res) {
  try {
    const { id } = req.params;
    const { name, description, price, durationMinutes, sortOrder, isActive } =
      req.body;

    const [result] = await pool.query(
      `
      UPDATE services
      SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        price = COALESCE(?, price),
        duration_minutes = COALESCE(?, duration_minutes),
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active)
      WHERE id = ?
      `,
      [
        name != null ? String(name).trim() : null,
        description != null ? String(description).trim() : null,
        price != null ? Number(price) : null,
        durationMinutes != null ? Number(durationMinutes) : null,
        sortOrder != null ? Number(sortOrder) : null,
        isActive != null ? (isActive ? 1 : 0) : null,
        id,
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Servicio no encontrado." });
    }

    return res.json({ ok: true });
  } catch (error) {
    console.error("updateService:", error);
    return res.status(500).json({
      message: "Error actualizando servicio.",
      detail: error.message,
    });
  }
}

export async function deleteService(req, res) {
  try {
    const { id } = req.params;

    const [result] = await pool.query(`DELETE FROM services WHERE id = ?`, [id]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Servicio no encontrado." });
    }

    return res.json({ ok: true });
  } catch (error) {
    console.error("deleteService:", error);
    return res.status(500).json({
      message: "Error eliminando servicio.",
      detail: error.message,
    });
  }
}