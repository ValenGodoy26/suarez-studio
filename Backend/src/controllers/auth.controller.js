import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";
import { getJwtSecret } from "../config/env.js";

function signToken(admin) {
  return jwt.sign(
    {
      id: admin.id,
      username: admin.username,
      role: "ADMIN",
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

function looksHashed(password) {
  return typeof password === "string" && password.startsWith("$2");
}

export async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username?.trim() || !password?.trim()) {
      return res.status(400).json({
        ok: false,
        message: "Usuario y contraseña son obligatorios.",
      });
    }

    const [rows] = await pool.query(
      `
      SELECT id, username, password
      FROM admins
      WHERE username = ?
      LIMIT 1
      `,
      [username.trim()]
    );

    if (!rows.length) {
      return res.status(401).json({ ok: false, message: "Credenciales inválidas." });
    }

    const admin = rows[0];
    let isValid = false;

    if (looksHashed(admin.password)) {
      isValid = await bcrypt.compare(password.trim(), admin.password);
    } else {
      isValid = admin.password === password.trim();

      if (isValid) {
        const hashed = await bcrypt.hash(password.trim(), 10);

        await pool.query(
          `
          UPDATE admins
          SET password = ?
          WHERE id = ?
          `,
          [hashed, admin.id]
        );
      }
    }

    if (!isValid) {
      return res.status(401).json({ ok: false, message: "Credenciales inválidas." });
    }

    const token = signToken(admin);

    return res.json({
      ok: true,
      token,
      admin: {
        id: admin.id,
        username: admin.username,
      },
    });
  } catch (error) {
    console.error("login:", error);
    return res.status(500).json({
      ok: false,
      message: "Error en login.",
      detail: error.message,
    });
  }
}

export async function me(req, res) {
  try {
    const [rows] = await pool.query(
      `
      SELECT id, username
      FROM admins
      WHERE id = ?
      LIMIT 1
      `,
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({ ok: false, message: "Admin no encontrado." });
    }

    return res.json({
      ok: true,
      admin: rows[0],
    });
  } catch (error) {
    console.error("me:", error);
    return res.status(500).json({
      ok: false,
      message: "Error obteniendo sesión.",
      detail: error.message,
    });
  }
}
