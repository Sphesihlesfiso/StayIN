import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/errors";
import { errorResponse } from "../utils/apiResponce";

export const errorHandler: ErrorRequestHandler = (
  error,
  req,
  res,
  next,
) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    if (error.statusCode >= 500) {
      console.error("Application error:", error);
    }

    return res
      .status(error.statusCode)
      .json(errorResponse(error.message));
  }

  console.error("Unexpected application error:", error);

  return res
    .status(500)
    .json(errorResponse("Internal server error."));
};