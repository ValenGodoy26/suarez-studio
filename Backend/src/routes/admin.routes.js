import { Router } from "express";
import { getDashboard } from "../controllers/admin.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/dashboard", requireAuth, getDashboard);

export default router;