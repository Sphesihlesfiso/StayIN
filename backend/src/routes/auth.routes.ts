import { Router } from "express"

import {
  loginUser,
  registerUser,
  logoutUser,
  checkAuth,
  forgotPassword,
  resetPassword,
  verifyUserEmail,
} from "../controller/auth.controller"
import { protectRoute } from "../middleware/protectRoute"
import {
  resendVerification,
} from "../controller/auth.controller"
const router = Router()

router.post("/sign-up", registerUser)
router.post("/sign-in", loginUser)
router.post("/sign-out", protectRoute, logoutUser)

router.post("/forgot-password", forgotPassword)
router.post("/reset-password", resetPassword)
router.post("/verify-email", verifyUserEmail)
router.post("/resend-verification", resendVerification)
router.get("/check", protectRoute, checkAuth)

export default router