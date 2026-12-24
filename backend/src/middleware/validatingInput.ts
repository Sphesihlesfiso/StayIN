import type { RequestHandler } from "express";
import { errorResponse } from "../utils/apiResponce";

export const validatePositiveIntegerParam = (
  paramName = "id",
): RequestHandler => {
  return (req, res, next) => {
    const rawValue = req.params[paramName];

    if (typeof rawValue !== "string" || !/^\d+$/.test(rawValue)) {
      return res.status(400).json(
        errorResponse(
          `Invalid ${paramName} parameter. Expected a positive integer.`,
        ),
      );
    }

    const parsedValue = Number(rawValue);

    if (!Number.isSafeInteger(parsedValue) || parsedValue <= 0) {
      return res.status(400).json(
        errorResponse(
          `Invalid ${paramName} parameter. Expected a positive integer.`,
        ),
      );
    }

    next();
  };
};