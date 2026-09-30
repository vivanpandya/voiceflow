import { describe, expect, it, vi } from "vitest";

import {
  sendError,
  sendSuccess,
} from "../../../src/utils/api-response.js";

describe("API response utilities", () => {
  const createResponseMock = () => {
    const response = {
      status: vi.fn(),
      json: vi.fn(),
    };

    response.status.mockReturnValue(response);

    return response;
  };

  describe("sendSuccess", () => {
    it("should send a successful response", () => {
      const response = createResponseMock();

      sendSuccess(
        response as never,
        "Request successful",
        { id: "123" }
      );

      expect(response.status).toHaveBeenCalledWith(200);

      expect(response.json).toHaveBeenCalledWith({
        success: true,
        message: "Request successful",
        data: {
          id: "123",
        },
      });
    });

    it("should send a successful response without data", () => {
      const response = createResponseMock();

      sendSuccess(
        response as never,
        "Request successful"
      );

      expect(response.status).toHaveBeenCalledWith(200);

      expect(response.json).toHaveBeenCalledWith({
        success: true,
        message: "Request successful",
      });
    });

    it("should use a custom status code", () => {
      const response = createResponseMock();

      sendSuccess(
        response as never,
        "Resource created",
        { id: "123" },
        201
      );

      expect(response.status).toHaveBeenCalledWith(201);
    });
  });

  describe("sendError", () => {
    it("should send an error response", () => {
      const response = createResponseMock();

      sendError(
        response as never,
        "Something went wrong",
        400
      );

      expect(response.status).toHaveBeenCalledWith(400);

      expect(response.json).toHaveBeenCalledWith({
        success: false,
        message: "Something went wrong",
      });
    });

    it("should include errors when provided", () => {
      const response = createResponseMock();

      sendError(
        response as never,
        "Validation failed",
        400,
        {
          field: "text",
        }
      );

      expect(response.json).toHaveBeenCalledWith({
        success: false,
        message: "Validation failed",
        errors: {
          field: "text",
        },
      });
    });
  });
});