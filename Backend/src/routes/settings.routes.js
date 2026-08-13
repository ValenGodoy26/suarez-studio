import { Router } from "express";
import {
  getPublicSettings,
  getAdminSettings,
  saveSettings,
} from "../controllers/settings.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/public", getPublicSettings);
router.get("/", requireAuth, getAdminSettings);
router.put("/", requireAuth, saveSettings);

/* Compatibilidad con frontend/admin viejo */
router.get("/admin", requireAuth, getAdminSettings);
router.put("/admin", requireAuth, saveSettings);

export default router;