import { Router } from "express";

import {
  addNearbyPlace,
  getPropertyNearbyPlaces,
  editNearbyPlace,
  removeNearbyPlace,
} from "../controller/nearbyPlace.controller";

import { protectRoute } from "../middleware/protectRoute";
import { validatePositiveIntegerParam } from "../middleware/validatingInput";

const router = Router();

router.get(
  "/properties/:id/nearby-places",
  validatePositiveIntegerParam("id"),
  getPropertyNearbyPlaces
);

router.post(
  "/properties/:id/nearby-places",
  protectRoute,
  validatePositiveIntegerParam("id"),
  addNearbyPlace
);

router.patch(
  "/nearby-places/:id",
  protectRoute,
  validatePositiveIntegerParam("id"),
  editNearbyPlace
);

router.delete(
  "/nearby-places/:id",
  protectRoute,
  validatePositiveIntegerParam("id"),
  removeNearbyPlace
);

export default router;