import { describe, expect, it, vi } from "vitest";

import { asyncHandler } from "../../../src/utils/async-handler.js";

describe("asyncHandler", () => {
  it("should execute the wrapped handler", async () => {
    const handler = vi.fn().mockResolvedValue(undefined);
    const next = vi.fn();

    const wrappedHandler = asyncHandler(handler);

    await wrappedHandler(
      {} as never,
      {} as never,
      next
    );

    expect(handler).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it("should pass rejected errors to next", async () => {
    const error = new Error("Something went wrong");

    const handler = vi.fn().mockRejectedValue(error);
    const next = vi.fn();

    const wrappedHandler = asyncHandler(handler);

    wrappedHandler(
      {} as never,
      {} as never,
      next
    );

    await new Promise((resolve) => setImmediate(resolve));

    expect(next).toHaveBeenCalledWith(error);
  });
});