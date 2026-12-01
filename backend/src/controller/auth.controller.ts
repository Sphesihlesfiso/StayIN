import { signIn, signUp } from "../services/auth.service";
import { asyncHandler } from "../utils/asyncHandler";
import { Request, Response } from "express";

import { errorResponse, successResponse, validationError } from '../utils/apiResponce';

import { loginUserSchema } from '@shared/schema/auth.schema';
import { createUserSchema } from '../../../shared/schema/auth.schema';
import { generateWebTokens } from "../utils/generateTokens";
import { generateJsontoken } from "../utils/generateToken";


export const registerUser = asyncHandler(
  async (req: Request, res: Response) => {
    try {
        const parsed = createUserSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json(validationError(parsed.error.issues));
        }
        const user=await signUp(parsed.data);
        if (user){
            generateWebTokens(user.id,res)
            res.status(201).json(successResponse(user,"User succsessfull registerd."));
        }
    } catch (error) {
        res.status(400).json(errorResponse("Failed to register user."))
    }
    })

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
    try {
        const parsed = loginUserSchema.safeParse(req.body);
        if (!parsed.success) {
        return res.status(400).json(validationError(parsed.error.issues));
        }

        const user=await signIn(parsed.data);
        if (user){
            generateJsontoken(user.id,res)
            
            res.status(200).json(successResponse(user, "Loged in user."));
        }
    } catch (error) {
        res.status(400).json(errorResponse("Failed to login user."))
    }
 
});

export const logoutUser =asyncHandler(async(req:Request,res:Response)=> {
    try {
        res.cookie("jwt","",{maxAge:0});
        res.status(200).json(successResponse("","Succsessfully loged out."))

    } catch (error) {
        res.status(400).json(errorResponse("Failed to logout."))
    }
    }
)