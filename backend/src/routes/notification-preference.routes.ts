import { Router } from "express";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "../controller/notification-preference.controller";
import { protectRoute } from "../middleware/protectRoute";

const router = Router();

router.use(protectRoute);

router.get("/", getNotificationPreferences);
router.patch("/", updateNotificationPreferences);

export default router;