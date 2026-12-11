import { describe, expect, it } from "vitest";
import { attendancePercent, periodStart, schoolDate } from "@/lib/attendance";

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

describe("school calendar", () => {
  it("uses the Uzbekistan school date across UTC midnight", () => {
    expect(schoolDate(new Date("2026-12-10T20:00:00Z"))).toBe("2026-12-11");
  });
  it("includes seven school dates in a weekly report", () => {
    expect(periodStart("week", new Date("2026-12-10T20:00:00Z"))).toBe("2026-12-05");
  });
  it("starts monthly reports on the school calendar month", () => {
    expect(periodStart("month", new Date("2026-12-31T20:00:00Z"))).toBe("2027-01-01");
  });
  it("starts yearly reports on January first", () => {
    expect(periodStart("year", new Date("2026-12-31T20:00:00Z"))).toBe("2027-01-01");
  });
});
