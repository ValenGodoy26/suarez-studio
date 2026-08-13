import { Router } from "express";
import {
  listServices,
  createService,
  updateService,
  deleteService,
} from "../controllers/services.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", listServices);
router.post("/", requireAuth, createService);
router.put("/:id", requireAuth, updateService);
router.delete("/:id", requireAuth, deleteService);

export default router;