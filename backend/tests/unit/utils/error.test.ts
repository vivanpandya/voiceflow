import { describe, expect, it } from "vitest";

import { AppError } from "../../../src/utils/error.js";

describe("AppError", () => {
  it("should create an error with the default status code", () => {
    const error = new AppError("Something went wrong");

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
    expect(error.message).toBe("Something went wrong");
    expect(error.statusCode).toBe(500);
    expect(error.isOperational).toBe(true);
  });

  it("should create an error with a custom status code", () => {
    const error = new AppError(
      "Resource not found",
      404
    );

    expect(error.message).toBe("Resource not found");
    expect(error.statusCode).toBe(404);
  });

  it("should support custom operational status", () => {
    const error = new AppError(
      "Internal error",
      500,
      false
    );

    expect(error.isOperational).toBe(false);
  });

  it("should have the correct error name", () => {
    const error = new AppError("Test error");

    expect(error.name).toBe("AppError");
  });
});