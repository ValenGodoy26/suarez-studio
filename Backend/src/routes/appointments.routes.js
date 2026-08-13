import { Router } from "express";
import {
  createAppointment,
  listAdminAppointments,
  updateAppointmentStatus,
  deleteAppointment,
} from "../controllers/appointments.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/", createAppointment);
router.get("/admin", requireAuth, listAdminAppointments);
router.patch("/:id/status", requireAuth, updateAppointmentStatus);
router.delete("/:id", requireAuth, deleteAppointment);

export default router;
