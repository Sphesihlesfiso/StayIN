import { Router } from "express"

import {
  deleteUserAccount,
  getUserInfo,
  updateUserInfo,
  changePassword,
} from "../controller/user.contoller"

import { protectRoute } from "../middleware/protectRoute"

const router = Router()

router.get("/me", protectRoute, getUserInfo)
router.patch("/me", protectRoute, updateUserInfo)
router.patch("/me/password", protectRoute, changePassword)
router.delete("/me", protectRoute, deleteUserAccount)

export default router