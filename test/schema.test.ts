import { describe, expect, it } from "vitest";
import { docsExtension } from "../src/content/schema";

const valid = {
  description: "A page",
  tags: "ci gitflow",
  dates: { posted: "2026-12-16", validation: "2026-12-17" },
};

describe("docsExtension", () => {
  it("splits tags on any whitespace", () => {
    const parsed = docsExtension.parse({ ...valid, tags: "ci  gitflow " });
    expect(parsed.tags).toEqual(["ci", "gitflow"]);
  });

  it("accepts Date and string dates", () => {
    const parsed = docsExtension.parse({
      ...valid,
      dates: {
        posted: new Date("2026-12-16"),
        validation: "2026-12-17",
      },
    });
    expect(parsed.dates.posted).toBeInstanceOf(Date);
    expect(parsed.dates.validation).toBeInstanceOf(Date);
  });

  it("rejects a missing description", () => {
    const result = docsExtension.safeParse({
      tags: valid.tags,
      dates: valid.dates,
    });
    expect(result.success).toBe(false);
  });

  it("rejects validation before posted", () => {
    const result = docsExtension.safeParse({
      ...valid,
      dates: { posted: "2026-12-17", validation: "2026-12-16" },
    });
    expect(result.success).toBe(false);
  });
});
