import { Router } from "express";
import { shareProperty } from "../controller/property-share.controller";
import { validatePositiveIntegerParam } from "../middleware/validatingInput";

const router = Router();

router.get(
  "/properties/:id",
  validatePositiveIntegerParam(),
  shareProperty,
);

export default router;