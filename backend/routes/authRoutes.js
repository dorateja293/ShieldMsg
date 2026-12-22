import { Router } from "express";
import { login, me, register } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireDatabase } from "../middleware/requireDatabase.js";

export const authRoutes = Router();

authRoutes.post("/register", requireDatabase, register);
authRoutes.post("/login", requireDatabase, login);
authRoutes.get("/me", requireAuth, me);
