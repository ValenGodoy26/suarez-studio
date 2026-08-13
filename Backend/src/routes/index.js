import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "./auth.routes.js";
import servicesRoutes from "./services.routes.js";
import galleryRoutes from "./gallery.routes.js";
import adminRoutes from "./admin.routes.js";
import slotsRoutes from "./slots.routes.js";
import appointmentsRoutes from "./appointments.routes.js";
import settingsRoutes from "./settings.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/services", servicesRoutes);
router.use("/gallery", galleryRoutes);
router.use("/admin", adminRoutes);
router.use("/slots", slotsRoutes);
router.use("/appointments", appointmentsRoutes);
router.use("/settings", settingsRoutes);

export default router;
