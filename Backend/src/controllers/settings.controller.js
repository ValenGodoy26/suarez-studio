import { pool } from "../config/db.js";

const DEFAULT_SETTINGS = {
  site_name: "Suarez Studio",
  site_tagline:
    "Cortes modernos. Estilo urbano. Una experiencia cuidada desde que entrás hasta que salís.",
  hero_badge: "Barbería urbana premium",
  hero_cta_primary: "Reservar turno",
  hero_cta_secondary: "Ver trabajos",
  address_line_1: "Av. Corrientes 1234",
  address_line_2: "Concordia, Entre Ríos",
  business_hours_week: "Lun a Vie: 10:00 - 20:00",
  business_hours_sat: "Sáb: 10:00 - 18:00",
  instagram_url: "https://www.instagram.com/nahuebarbber/",
  whatsapp_url: "https://wa.me/5490000000000",
  footer_text:
    "Barbería urbana premium con identidad, detalle y estilo moderno.",
};

const KEY_ALIASES = {
  site_name: ["siteName"],
  site_tagline: ["siteTagline", "heroSubtitle"],
  hero_badge: ["heroBadge"],
  hero_cta_primary: ["heroCtaPrimary"],
  hero_cta_secondary: ["heroCtaSecondary"],
  address_line_1: ["addressLine1"],
  address_line_2: ["addressLine2"],
  business_hours_week: ["businessHoursWeek"],
  business_hours_sat: ["businessHoursSat"],
  instagram_url: ["instagramUrl"],
  whatsapp_url: ["whatsappUrl"],
  footer_text: ["footerText"],
};

const ALIAS_TO_CANONICAL = Object.entries(KEY_ALIASES).reduce(
  (acc, [canonical, aliases]) => {
    acc[canonical] = canonical;
    for (const alias of aliases) acc[alias] = canonical;
    return acc;
  },
  {}
);

function normalizeSettingsPayload(payload = {}) {
  const normalized = {};

  for (const [rawKey, rawValue] of Object.entries(payload)) {
    const key = ALIAS_TO_CANONICAL[rawKey];
    if (!key) continue;
    normalized[key] = rawValue != null ? String(rawValue) : "";
  }

  return normalized;
}

async function readSettingsMap() {
  const [rows] = await pool.query(`
    SELECT setting_key AS settingKey, setting_value AS settingValue
    FROM site_settings
  `);

  const rawMap = {};
  for (const row of rows) {
    rawMap[row.settingKey] = row.settingValue ?? "";
  }

  const settings = { ...DEFAULT_SETTINGS };

  for (const [canonical, defaultValue] of Object.entries(DEFAULT_SETTINGS)) {
    const aliases = [canonical, ...(KEY_ALIASES[canonical] || [])];
    const foundKey = aliases.find((alias) =>
      Object.prototype.hasOwnProperty.call(rawMap, alias)
    );

    settings[canonical] = foundKey ? rawMap[foundKey] : defaultValue;
  }

  return settings;
}

export async function getPublicSettings(_req, res) {
  try {
    const settings = await readSettingsMap();

    return res.json({
      ok: true,
      settings,
    });
  } catch (error) {
    console.error("getPublicSettings:", error);
    return res.status(500).json({
      ok: false,
      message: "Error obteniendo configuración pública.",
      detail: error.message,
    });
  }
}

export async function getAdminSettings(_req, res) {
  try {
    const settings = await readSettingsMap();

    return res.json({
      ok: true,
      settings,
    });
  } catch (error) {
    console.error("getAdminSettings:", error);
    return res.status(500).json({
      ok: false,
      message: "Error obteniendo configuración.",
      detail: error.message,
    });
  }
}

export async function saveSettings(req, res) {
  const connection = await pool.getConnection();

  try {
    const payload = normalizeSettingsPayload(req.body || {});
    const entries = Object.entries(payload);

    if (!entries.length) {
      return res.status(400).json({
        ok: false,
        message: "No se recibieron datos válidos para guardar.",
      });
    }

    await connection.beginTransaction();

    for (const [key, value] of entries) {
      await connection.query(
        `
        INSERT INTO site_settings (setting_key, setting_value)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE
          setting_value = VALUES(setting_value)
        `,
        [key, value]
      );

      for (const legacyKey of KEY_ALIASES[key] || []) {
        await connection.query(
          `DELETE FROM site_settings WHERE setting_key = ?`,
          [legacyKey]
        );
      }
    }

    await connection.commit();

    const settings = await readSettingsMap();

    return res.json({
      ok: true,
      message: "Configuración guardada correctamente.",
      settings,
    });
  } catch (error) {
    await connection.rollback();
    console.error("saveSettings:", error);
    return res.status(500).json({
      ok: false,
      message: "Error guardando configuración.",
      detail: error.message,
    });
  } finally {
    connection.release();
  }
}