import { pool } from "../config/db.js";

export async function healthCheck(_req, res) {
  try {
    await pool.query("SELECT 1");

    return res.status(200).json({
      ok: true,
      db: true,
      project: "Suarez Studio",
      message: "API y base de datos funcionando correctamente",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      db: false,
      message: "La API respondió pero falló la conexión a la base de datos",
      error: error.message,
    });
  }
}