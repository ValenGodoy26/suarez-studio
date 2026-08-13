import { Router } from "express";
import {
  listPublicSlots,
  listAdminSlots,
  generateSlots,
  deleteSlot,
} from "../controllers/slots.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();

// PUBLICO
router.get("/", listPublicSlots);

// ADMIN
router.get("/admin", requireAuth, listAdminSlots);
router.post("/generate", requireAuth, generateSlots);
router.delete("/:id", requireAuth, deleteSlot);

export default router;