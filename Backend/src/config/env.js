import dotenv from "dotenv";

dotenv.config();

const DEV_FALLBACK_JWT_SECRET = "suarez_studio_dev_only_change_me";

export function isProduction() {
  return process.env.NODE_ENV === "production";
}

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET.trim();
  }

  if (isProduction()) {
    throw new Error("Falta JWT_SECRET en el entorno de producción.");
  }

  return DEV_FALLBACK_JWT_SECRET;
}

export function validateEnv() {
  const warnings = [];

  if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
    warnings.push(
      "JWT_SECRET no está definido. Se usará un valor temporal solo para desarrollo local."
    );
  } else if (process.env.JWT_SECRET.trim().length < 32) {
    warnings.push(
      "JWT_SECRET es demasiado corto. Usá un valor aleatorio de al menos 32 caracteres para producción."
    );
  }

  if (!process.env.FRONTEND_URL || !process.env.FRONTEND_URL.trim()) {
    warnings.push(
      "FRONTEND_URL no está definido. Se usará http://localhost:5173 por defecto."
    );
  }

  return warnings;
}
