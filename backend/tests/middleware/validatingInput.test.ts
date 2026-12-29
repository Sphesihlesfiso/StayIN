import { describe, expect, it, vi } from "vitest";
import type { Request, Response, NextFunction } from "express";

import { validatePositiveIntegerParam } from "../../src/middleware/validatingInput";

describe("validatePositiveIntegerParam", () => {
  const createMocks = (value: string | undefined, paramName = "id") => {
    const req = {
      params: value === undefined ? {} : { [paramName]: value },
    } as Request;

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    return { req, res, next };
  };

  it("should allow a valid positive integer", () => {
    const { req, res, next } = createMocks("12");

    validatePositiveIntegerParam()(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("should reject non-numeric values", () => {
    const { req, res, next } = createMocks("abc");

    validatePositiveIntegerParam()(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject zero", () => {
    const { req, res, next } = createMocks("0");

    validatePositiveIntegerParam()(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject negative numbers", () => {
    const { req, res, next } = createMocks("-5");

    validatePositiveIntegerParam()(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject decimal numbers", () => {
    const { req, res, next } = createMocks("1.5");

    validatePositiveIntegerParam()(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject unsafe integers", () => {
    const { req, res, next } = createMocks("9007199254740992");

    validatePositiveIntegerParam()(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it("should support custom parameter names", () => {
    const { req, res, next } = createMocks("25", "propertyId");

    validatePositiveIntegerParam("propertyId")(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });
});