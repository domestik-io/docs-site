import { describe, expect, it } from "vitest";
import { breadcrumbGroups } from "../src/sidebar/breadcrumb";

const sidebar = [
  {
    label: "CI",
    entries: [
      { label: "Comprendre", isCurrent: false },
      {
        label: "Référence",
        entries: [{ label: "build", isCurrent: true }],
      },
    ],
  },
];

describe("breadcrumbGroups", () => {
  it("lists the groups above the current page", () => {
    expect(breadcrumbGroups(sidebar)).toEqual(["CI", "Référence"]);
  });

  it("is empty for a top-level page", () => {
    expect(breadcrumbGroups([{ label: "x", isCurrent: true }])).toEqual([]);
  });

  it("is undefined when no page is current", () => {
    expect(
      breadcrumbGroups([{ label: "x", isCurrent: false }]),
    ).toBeUndefined();
  });
});
