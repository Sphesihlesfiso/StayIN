import { Prisma } from "@prisma/client";
import { AppError } from "../errors/errors";

export const handlePrismaError = (error: unknown): never => {
  // Preserve application errors without logging them as Prisma errors.
  if (error instanceof AppError) {
    throw error;
  }

  console.error("Prisma error:", error);

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P2002":
        throw new AppError(
          "A record with this information already exists.",
          409,
        );

      case "P2025":
        throw new AppError(
          "The requested record could not be found.",
          404,
        );

      case "P2003":
        throw new AppError(
          "This operation cannot be completed because related records exist.",
          409,
        );

      default:
        throw new AppError("A database operation failed.", 500);
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    throw new AppError("Invalid database operation.", 400);
  }

  throw new AppError("An unexpected database error occurred.", 500);
};