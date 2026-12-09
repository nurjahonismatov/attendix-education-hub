import { describe, expect, it } from "vitest";
import { attendancePercent } from "@/lib/attendance";

describe("attendancePercent", () => {
  it("present / eligible × 100", () => {
    expect(attendancePercent(["present", "present", "absent", "absent"])).toBe(50);
  });
  it("excused lessons are not eligible", () => {
    expect(attendancePercent(["present", "excused", "absent"])).toBe(50);
  });
  it("late and left early are not present", () => {
    expect(attendancePercent(["late", "left_early", "absent", "absent"])).toBe(0);
  });
  it("no eligible lessons gives null", () => {
    expect(attendancePercent(["excused"])).toBeNull();
  });
});
