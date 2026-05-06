import { describe, expect, it } from "vitest";
import { fail, ok } from "@/lib/result";

describe("result helpers", () => {
  it("creates typed success and failure objects", () => {
    expect(ok({ id: "lesson-1" })).toEqual({
      success: true,
      data: { id: "lesson-1" },
    });

    expect(fail("AI_NOT_CONFIGURED", "Configure an AI provider first.")).toEqual({
      success: false,
      error: {
        code: "AI_NOT_CONFIGURED",
        message: "Configure an AI provider first.",
      },
    });
  });
});
