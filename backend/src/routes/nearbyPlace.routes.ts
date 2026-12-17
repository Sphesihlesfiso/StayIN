import { Router } from "express";

import {
  addNearbyPlace,
  getPropertyNearbyPlaces,
  editNearbyPlace,
  removeNearbyPlace,
} from "../controller/nearbyPlace.controller";

import { protectRoute } from "../middleware/protectRoute";
import { checkParams } from "../middleware/validatingInput";

const router = Router();

router.get(
  "/properties/:id/nearby-places",
  checkParams("id"),
  getPropertyNearbyPlaces
);

router.post(
  "/properties/:id/nearby-places",
  protectRoute,
  checkParams("id"),
  addNearbyPlace
);

router.patch(
  "/nearby-places/:id",
  protectRoute,
  checkParams("id"),
  editNearbyPlace
);

router.delete(
  "/nearby-places/:id",
  protectRoute,
  checkParams("id"),
  removeNearbyPlace
);

export default router;