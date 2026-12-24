import jwt from "jsonwebtoken";
import type { Response } from "express";
import { AppError } from "../errors/errors";

const TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000;

export const generateWebTokens = (
  userId: number,
  res: Response,
): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new AppError("Server configuration error.", 500);
  }

  const token = jwt.sign({ userId }, secret, {
    expiresIn: "7d",
  });

  const isProduction = process.env.NODE_ENV === "production";

  res.cookie("jwt", token, {
    maxAge: TOKEN_EXPIRY,
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  });

  return token;
};