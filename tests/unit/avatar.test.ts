import { describe, expect, it } from "vitest";
import { getAvatarTone, getInitials } from "@/lib/avatar";

describe("avatar helpers", () => {
  it("computes initials from single and multi-word names", () => {
    expect(getInitials("Elena Vance")).toBe("EV");
    expect(getInitials("  Marcus   Lee  Chen ")).toBe("MC");
    expect(getInitials("Priya")).toBe("PR");
    expect(getInitials("   ")).toBe("?");
  });

  it("returns deterministic tone classes for the same name", () => {
    const first = getAvatarTone("Elena Vance");
    const second = getAvatarTone("Elena Vance");
    expect(first).toBe(second);
    expect(first.length).toBeGreaterThan(0);
  });
});
