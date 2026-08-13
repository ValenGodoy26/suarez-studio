import { Router } from "express";
import { login, me } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { loginRateLimit } from "../middlewares/loginRateLimit.middleware.js";

const router = Router();

router.post("/login", loginRateLimit, login);
router.get("/me", requireAuth, me);

export default router;
