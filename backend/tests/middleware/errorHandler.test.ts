import { afterEach, describe, expect, it, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";

import { errorHandler } from "../../src/middleware/errorHandler.error";
import { AppError } from "../../src/errors/errors";

const createMocks = (headersSent = false) => {
  const req = {} as Request;

  const res = {
    headersSent,
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response;

  const next = vi.fn() as NextFunction;

  return { req, res, next };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("errorHandler", () => {
  it("should return the status and message of an AppError", () => {
    const { req, res, next } = createMocks();
    const error = new AppError("Not found", 404);

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Not found",
      data: null,
    });

    expect(next).not.toHaveBeenCalled();
  });

  it("should log an AppError with a server error status", () => {
    const { req, res, next } = createMocks();
    const error = new AppError("Database failure", 500);
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    errorHandler(error, req, res, next);

    expect(consoleSpy).toHaveBeenCalledWith("Application error:", error);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  it("should return a generic 500 response for unexpected errors", () => {
    const { req, res, next } = createMocks();
    const error = new Error("Unexpected failure");
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    errorHandler(error, req, res, next);

    expect(consoleSpy).toHaveBeenCalledWith(
      "Unexpected application error:",
      error,
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Internal server error.",
      data: null,
    });

    expect(next).not.toHaveBeenCalled();
  });

  it("should pass the error to next when headers have already been sent", () => {
    const { req, res, next } = createMocks(true);
    const error = new Error("Headers already sent");

    errorHandler(error, req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});