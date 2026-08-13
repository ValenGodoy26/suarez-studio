import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import { testConnection } from "./config/db.js";
import apiRoutes from "./routes/index.js";
import { validateEnv } from "./config/env.js";

const app = express();
const PORT = process.env.PORT || 4000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.disable("x-powered-by");
app.set("trust proxy", 1);

const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

app.use(morgan("dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api", apiRoutes);

app.get("/", (_req, res) => {
  res.json({
    ok: true,
    project: "Suarez Studio API",
    message: "Backend funcionando correctamente",
  });
});

app.use((req, res) => {
  res.status(404).json({
    ok: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, _req, res, _next) => {
  console.error("❌ Error no controlado:", err);

  if (err?.name === "MulterError" && err?.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      ok: false,
      message: "La imagen supera el tamaño máximo permitido de 5 MB.",
    });
  }

  res.status(err.status || 500).json({
    ok: false,
    message: err.message || "Error interno del servidor",
  });
});

async function startServer() {
  const envWarnings = validateEnv();

  if (envWarnings.length) {
    console.warn("⚠️ Advertencias de entorno:");
    envWarnings.forEach((warning) => console.warn(` - ${warning}`));
  }

  await testConnection();

  app.listen(PORT, () => {
    console.log(`✅ Backend Suarez Studio corriendo en http://localhost:${PORT}`);
  });
}

startServer();
