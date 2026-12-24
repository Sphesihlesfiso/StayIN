import { Router } from "express";

import { protectRoute } from "../middleware/protectRoute";

import {
  savePropertyController,
  removeSavedPropertyController,
  getSavedPropertiesController,
} from "../controller/saved-property.controller";

const router = Router();

// All saved-property routes require authentication
router.use(protectRoute);

router.post("/:propertyId", savePropertyController);

router.delete("/:propertyId", removeSavedPropertyController);

router.get("/", getSavedPropertiesController);

export default router;