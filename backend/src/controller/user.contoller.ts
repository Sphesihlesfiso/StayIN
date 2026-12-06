import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { deleteUser, forgotPassword, getUser } from "../services/user.service";
import { updateUser } from "../services/user.service";
import { successResponse, validationError, errorResponse } from '../utils/apiResponce';
import { updateUserSchema } from "@shared/schema/user.schema";
import { json } from "zod";


export const deleteUserAccount = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    try {
      await deleteUser(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json(errorResponse("Failed to delete user account."));
    }
   
  },
);

export const updateUserInfo = asyncHandler(

  async (req: Request, res: Response) => {
    try {
   
        const parsed = updateUserSchema.safeParse(req.body);
        const id = Number(req.params.id);
        if (!parsed.success) {
          return res.status(400).json(validationError(parsed.error.issues));
        }   

        const updatedUser =await updateUser(id, parsed.data);
        
        res.status(200).json(successResponse(updatedUser, "Updated user info."));
    } catch (error) {
      res.status(400),json(errorResponse("Failed to updated user details."))
    }
    
  },
);
export const getUserInfo = asyncHandler(async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const user = await getUser(id);
    res.status(200).json(successResponse(user, "User details."));
  } catch (error) {
    res.status(400).json(errorResponse("User details."));
  }
 
});
export const resertPassword = asyncHandler(async(req:Request,res:Response)=>{

  try {
    const {email,newPassword}=req.body

    const user=await forgotPassword(email,newPassword)

  } catch (error) {
    
  }
})
export const changePassword = asyncHandler(async(req:Request,res:Response)=>{

  try {
    const {email,newPassword}=req.body

    const user=await forgotPassword(email,newPassword)
    
  } catch (error) {
    
  }
})

