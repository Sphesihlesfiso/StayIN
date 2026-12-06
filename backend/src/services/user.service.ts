import prisma from "../config/db";
import { Prisma } from "@prisma/client";
import { handlePrismaError } from "../utils/handlePrismaError";
import { CreateUserInput } from "@shared/schema/auth.schema";
import { updateUserSchema, updateUserInput, ResetPasswordInput, ForgotPasswordInput } from '@shared/schema/user.schema';
import { email } from "zod";

export const getUser = async (id: number) => {
  try {
    return await prisma.user.findUnique({ where: { id } });
  } catch (error) {
    handlePrismaError(error);
  }
};
export const deleteUser = async (id: number) => {
  try {
    await prisma.user.delete({ where: { id } });
  } catch (error) {
    handlePrismaError(error);
  }
};
export const updateUser = async (id: number, data: updateUserInput) => {
  try {
    return await prisma.user.update({ where: { id }, data });
  } catch (error) {
    handlePrismaError(error);
  }
};
export const forgotPassword =async(email:string,data:ForgotPasswordInput)=>{
  try {
    const user=await prisma.user.update({where:{email:email},data})
    return user
  } catch (error) {
    handlePrismaError(error);
  }
}
export const resertPassword =async(email:string,data:ResetPasswordInput)=>{
  try {
    const user=await prisma.user.update({where:{email:email},data})
    return user
  } catch (error) {
    handlePrismaError(error);
  }
}

