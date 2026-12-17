import { NextFunction, Request, Response } from "express";
import { errorResponse } from "../utils/apiResponce";

export const checkParams =
  (paramName = "id") =>
  (req: Request, res: Response, next: NextFunction) => {
    const rawId = req.params[paramName];

    if (typeof rawId !== "string" || !/^\d+$/.test(rawId)) {
      return res.status(400).json(
        errorResponse(`Invalid ${paramName} parameter; expected a positive integer`)
      );
    }

    const parsedId = Number(rawId);

    if (!Number.isSafeInteger(parsedId) || parsedId <= 0) {
      return res.status(400).json(
        errorResponse(`Invalid ${paramName} parameter; expected a positive integer`)
      );
    }

    return next();
  };