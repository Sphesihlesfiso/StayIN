import { Router } from "express";
import { loginUser, registerUser,logoutUser, checkAuth } from "../controller/auth.controller";
import { protectRoute } from "../middleware/protectRoute";
const router =Router();
router.post("/sign-up",registerUser)
router.post("/sign-in",loginUser)
router.post("/sign-out",protectRoute,logoutUser)
router.get("/check",protectRoute,checkAuth)
export default router;