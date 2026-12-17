
import { Router } from "express";
import { deleteProperty, fetchAllProperties, getAllpropertiesByLandlord, getUniqueProperty, updatePropertyById, uploadProperty } from "../controller/property.controller";

import { checkParams } from "../middleware/validatingInput";
import { upload } from '../middleware/upload';
import { protectRoute } from '../middleware/protectRoute';

const router = Router();
router.get("/landlord",protectRoute,getAllpropertiesByLandlord)
router.get("/:id",checkParams(), getUniqueProperty);
router.get("/",fetchAllProperties)

router.post(
  "/",protectRoute,
  upload.array("images", 5),
  uploadProperty
);
router.delete("/:id",checkParams(),deleteProperty)
router.patch("/:id",checkParams(), protectRoute, upload.array("images", 5),updatePropertyById)
export default router;
