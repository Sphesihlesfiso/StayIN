import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt from "jsonwebtoken";
import prisma from '../config/db';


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

export const protectRoute: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.cookies?.jwt;
    if (!token) {
      res.status(401).json({ message: "Error unauthorised, no valid token." });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500).json({ message: "Server configuration error." });
      return;
    }

    const decoded = jwt.verify(token, secret);
    if (!decoded || typeof decoded === "string" || !("userId" in decoded)) {
      res.status(401).json({ message: "Error unauthorised: Invalid token payload." });
      return;
    }

    const userItem = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, username: true, role: true },
    });

    if (!userItem) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    req.user = userItem;
    next();
  } catch (error) {
    console.error("Error in protect route middleware:", error);
    res.status(401).json({ message: "Error unauthorised: Invalid or expired token." });
  }
};