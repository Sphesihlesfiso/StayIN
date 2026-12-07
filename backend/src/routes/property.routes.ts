
import { Router } from "express";
import { deleteProperty, fetchAllProperties, getAllpropertiesByLandlord, getUniqueProperty, updatePropertyById, uploadProperty } from "../controller/property.controller";

import { checkParams } from "../middleware/validatingInput";
import { upload } from '../middleware/upload';

const router = Router();
router.get("/:id",checkParams(), getUniqueProperty);
router.get("/",fetchAllProperties)
router.get("/landlord/:id",checkParams(),getAllpropertiesByLandlord)
router.post(
  "/",
  upload.array("images", 10),
  uploadProperty
);
router.delete("/:id",checkParams(),deleteProperty)
router.patch("/:id",checkParams(),  upload.array("images", 5),updatePropertyById)
export default router;
