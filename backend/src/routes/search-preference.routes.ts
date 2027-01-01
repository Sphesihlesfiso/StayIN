import { Router } from "express";

import {
  saveSearchPreference,
  getSearchPreference,
  deleteSearchPreference,
} from "../controller/search-preference.controller";

import { protectRoute } from "../middleware/protectRoute";

const router = Router();

router.use(protectRoute);

router.get("/", getSearchPreference);
router.post("/", saveSearchPreference);
router.put("/", saveSearchPreference);
router.delete("/", deleteSearchPreference);

export default router;