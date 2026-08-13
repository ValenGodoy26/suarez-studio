import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/env.js";

export function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({ ok: false, message: "No autorizado." });
    }

    const decoded = jwt.verify(token, getJwtSecret());

    req.user = decoded;
    next();
  } catch (_error) {
    return res.status(401).json({ ok: false, message: "Token inválido o vencido." });
  }
}
