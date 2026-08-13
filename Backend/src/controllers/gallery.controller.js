import { pool } from "../config/db.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsBasePath = path.join(__dirname, "..", "uploads");

function isLocalUpload(url) {
  return typeof url === "string" && url.startsWith("/uploads/");
}

async function removeLocalFile(url) {
  try {
    if (!isLocalUpload(url)) return;

    const relativePath = url.replace(/^\/uploads\//, "");
    const fullPath = path.join(uploadsBasePath, relativePath);

    await fs.unlink(fullPath);
  } catch (error) {
    if (error?.code !== "ENOENT") {
      console.error("removeLocalFile:", error);
    }
  }
}

export async function listGallery(req, res) {
  try {
    const showAll = req.query.all === "1";

    let sql = `
      SELECT
        id,
        image_url AS imageUrl,
        title,
        subtitle,
        sort_order AS sortOrder,
        is_active AS isActive,
        created_at AS createdAt
      FROM gallery_items
    `;

    if (!showAll) {
      sql += ` WHERE is_active = 1 `;
    }

    sql += ` ORDER BY sort_order ASC, id DESC `;

    const [rows] = await pool.query(sql);
    return res.json(rows);
  } catch (error) {
    console.error("listGallery:", error);
    return res.status(500).json({
      message: "Error listando galería.",
      detail: error.message,
    });
  }
}

export async function createGalleryItem(req, res) {
  try {
    const {
      imageUrl,
      title = "",
      subtitle = "",
      sortOrder = 0,
      isActive = 1,
    } = req.body;

    if (!imageUrl?.trim()) {
      return res.status(400).json({ message: "imageUrl es obligatorio." });
    }

    const [result] = await pool.query(
      `
      INSERT INTO gallery_items (image_url, title, subtitle, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        imageUrl.trim(),
        title?.trim() || null,
        subtitle?.trim() || null,
        Number(sortOrder || 0),
        isActive ? 1 : 0,
      ]
    );

    return res.status(201).json({ ok: true, id: result.insertId });
  } catch (error) {
    console.error("createGalleryItem:", error);
    return res.status(500).json({
      message: "Error creando item de galería.",
      detail: error.message,
    });
  }
}

export async function updateGalleryItem(req, res) {
  try {
    const { id } = req.params;
    const { imageUrl, title, subtitle, sortOrder, isActive } = req.body;

    const [existingRows] = await pool.query(
      `
      SELECT id, image_url AS imageUrl
      FROM gallery_items
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: "Item no encontrado." });
    }

    const previous = existingRows[0];

    const [result] = await pool.query(
      `
      UPDATE gallery_items
      SET
        image_url = COALESCE(?, image_url),
        title = COALESCE(?, title),
        subtitle = COALESCE(?, subtitle),
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active)
      WHERE id = ?
      `,
      [
        imageUrl != null ? String(imageUrl).trim() : null,
        title != null ? String(title).trim() : null,
        subtitle != null ? String(subtitle).trim() : null,
        sortOrder != null ? Number(sortOrder) : null,
        isActive != null ? (isActive ? 1 : 0) : null,
        id,
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Item no encontrado." });
    }

    if (
      imageUrl != null &&
      String(imageUrl).trim() &&
      previous.imageUrl &&
      previous.imageUrl !== String(imageUrl).trim()
    ) {
      await removeLocalFile(previous.imageUrl);
    }

    return res.json({ ok: true });
  } catch (error) {
    console.error("updateGalleryItem:", error);
    return res.status(500).json({
      message: "Error actualizando galería.",
      detail: error.message,
    });
  }
}

export async function deleteGalleryItem(req, res) {
  try {
    const { id } = req.params;

    const [existingRows] = await pool.query(
      `
      SELECT id, image_url AS imageUrl
      FROM gallery_items
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!existingRows.length) {
      return res.status(404).json({ message: "Item no encontrado." });
    }

    const imageUrl = existingRows[0].imageUrl;

    const [result] = await pool.query(`DELETE FROM gallery_items WHERE id = ?`, [
      id,
    ]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Item no encontrado." });
    }

    await removeLocalFile(imageUrl);

    return res.json({ ok: true });
  } catch (error) {
    console.error("deleteGalleryItem:", error);
    return res.status(500).json({
      message: "Error eliminando item.",
      detail: error.message,
    });
  }
}

export async function uploadGalleryImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No se recibió ninguna imagen." });
    }

    const relativeUrl = `/uploads/gallery/${req.file.filename}`;

    return res.status(201).json({
      ok: true,
      imageUrl: relativeUrl,
      filename: req.file.filename,
    });
  } catch (error) {
    console.error("uploadGalleryImage:", error);
    return res.status(500).json({
      message: "Error subiendo imagen.",
      detail: error.message,
    });
  }
}