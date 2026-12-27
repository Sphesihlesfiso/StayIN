import { Router } from "express";

import {
  loginUser,
  registerUser,
  logoutUser,
  checkAuth,
  forgotPassword,
  resetPassword,
  verifyUserEmail,
  resendVerification,
} from "../controller/auth.controller";

import { protectRoute } from "../middleware/protectRoute";

import { createRateLimiter } from "../middleware/rateLimiter";

import {
  loginLimiter,
  registerLimiter,
  passwordResetLimiter,
  verificationLimiter,
} from "../config/upstash";

const router = Router();

router.post(
  "/sign-up",
  createRateLimiter(registerLimiter),
  registerUser,
);

router.post(
  "/sign-in",
  createRateLimiter(loginLimiter),
  loginUser,
);

router.post("/sign-out", protectRoute, logoutUser);

router.post(
  "/forgot-password",
  createRateLimiter(passwordResetLimiter),
  forgotPassword,
);

router.post(
  "/reset-password",
  createRateLimiter(passwordResetLimiter),
  resetPassword,
);

router.post(
  "/verify-email",
  createRateLimiter(verificationLimiter),
  verifyUserEmail,
);

router.post(
  "/resend-verification",
  createRateLimiter(verificationLimiter),
  resendVerification,
);

router.get("/check", protectRoute, checkAuth);

export default router;