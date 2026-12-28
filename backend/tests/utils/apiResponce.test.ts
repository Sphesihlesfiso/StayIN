import { describe, expect, it } from "vitest";

import {
  successResponse,
  errorResponse,
  validationError,
} from "../../src/utils/apiResponce";

describe("API Response Utilities", () => {
  describe("successResponse", () => {
    it("should return a successful response with data and message", () => {
      const result = successResponse(
        { id: 1 },
        "Property created",
      );

      expect(result).toEqual({
        success: true,
        message: "Property created",
        data: { id: 1 },
      });
    });

    it("should use the default success message", () => {
      const result = successResponse({ id: 1 });

      expect(result.message).toBe("Success");
    });
  });

  describe("errorResponse", () => {
    it("should return an error response", () => {
      const result = errorResponse("Property not found");

      expect(result).toEqual({
        success: false,
        message: "Property not found",
        data: null,
      });
    });
  });

  describe("validationError", () => {
    it("should return validation errors", () => {
      const errors = [{ field: "email", message: "Invalid email" }];

      const result = validationError(errors);

      expect(result).toEqual({
        success: false,
        message: "Input validation failed.",
        errors,
        data: null,
      });
    });
  });
});