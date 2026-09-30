import { describe, expect, it } from "vitest";
import request from "supertest";

import app from "../../src/app.js";

describe("GET /api/health", () => {
  it("should return the API health status", async () => {
    const response = await request(app)
      .get("/api/health");

    expect(response.status).toBe(200);

    expect(response.body).toEqual({
      success: true,
      message: "VoiceFlow API is running",
    });
  });
});