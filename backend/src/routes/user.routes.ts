import { Router } from "express";
import { checkParams } from '../middleware/validatingInput';
import {
  deleteUserAccount,
  getUserInfo,
  updateUserInfo,
} from "../controller/user.contoller";
import { protectRoute } from "../middleware/protectRoute";

const router = Router();
router.get("/:id",checkParams(),protectRoute, getUserInfo);
router.delete("/:id", checkParams(),deleteUserAccount);
router.patch("/:id", checkParams(),updateUserInfo);
export default router;
