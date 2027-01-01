import { Router } from "express";

import { protectRoute } from "../middleware/protectRoute";

import {
  createProfile,
  fetchMyProfile,
  editProfile,
  changeAvailability,
  removeProfile,
  fetchDiscoverRoommates,
  createInterest,
  fetchReceivedInterests,
  fetchSentInterests,
  respondToInterest,
  cancelInterest,
  fetchMatches,
} from "../controller/roommate.controller";

const router = Router();

router.use(protectRoute);

// Profile
router.get("/profile", fetchMyProfile);
router.post("/profile", createProfile);
router.patch("/profile", editProfile);
router.patch("/profile/availability", changeAvailability);
router.delete("/profile", removeProfile);

// Discovery
router.get("/discover", fetchDiscoverRoommates);

// Interest requests
router.post("/interests", createInterest);
router.get("/interests/received", fetchReceivedInterests);
router.get("/interests/sent", fetchSentInterests);
router.patch(
  "/interests/:interestId/respond",
  respondToInterest,
);
router.patch(
  "/interests/:interestId/cancel",
  cancelInterest,
);

// Mutual matches
router.get("/matches", fetchMatches);

export default router;