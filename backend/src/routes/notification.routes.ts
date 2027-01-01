import { Router } from "express";

import {
  fetchNotifications,
  readNotification,
  readAllNotifications,
  removeNotification,
} from "../controller/notification.controller";

import { protectRoute } from "../middleware/protectRoute";
import { validatePositiveIntegerParam } from "../middleware/validatingInput";

const router = Router();

// All notification endpoints require authentication.
router.use(protectRoute);

// Retrieve notifications.
router.get("/", fetchNotifications);

// Mark all notifications as read.
// Keep this route before /:id routes.
router.patch("/read-all", readAllNotifications);

// Mark one notification as read.
router.patch(
  "/:id/read",
  validatePositiveIntegerParam(),
  readNotification,
);

// Delete one notification.
router.delete(
  "/:id",
  validatePositiveIntegerParam(),
  removeNotification,
);

export default router;