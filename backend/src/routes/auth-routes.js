// Kimlik doğrulama yönlendirmeleri: Kayıt, giriş ve korumalı oturum bilgisi uç noktalarını tanımlar.
import { Router } from "express";
import { login, me, register } from "../controllers/auth-controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, me);

export default router;
