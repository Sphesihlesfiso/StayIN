import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import prisma from "../config/db";
import { AppError } from "../errors/errors";

export interface AuthUser {
  id: number;
  email: string;
  username: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

interface JwtPayload {
  userId: number;
}

export const protectRoute: RequestHandler = async (req, res, next) => {
  try {
    const token = req.cookies?.jwt;
    

    if (!token) {
      throw new AppError("Unauthorized. Please sign in.", 401);
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new AppError("Server configuration error.", 500);
    }

    let decoded: string | jwt.JwtPayload;

    try {
      decoded = jwt.verify(token, secret);
    } catch (error) {
      if (
        error instanceof jwt.JsonWebTokenError ||
        error instanceof jwt.TokenExpiredError
      ) {
        throw new AppError("Invalid or expired session.", 401);
      }

      throw error;
    }

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "number" ||
      !Number.isSafeInteger(decoded.userId) ||
      decoded.userId <= 0
    ) {
      throw new AppError("Invalid authentication token.", 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
      },
    });

    if (!user) {
      throw new AppError("User account no longer exists.", 401);
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};