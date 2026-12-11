export type AttStatus = "present" | "absent" | "late" | "excused" | "left_early";
export const STATUSES: AttStatus[] = ["present", "absent", "late", "excused", "left_early"];

/**
 * Attendance % = present lessons / eligible completed lessons × 100.
 * Only "present" counts in the numerator; "excused" lessons are not eligible.
 */
export function attendancePercent(statuses: AttStatus[]): number | null {
  const eligible = statuses.filter((s) => s !== "excused");
  if (eligible.length === 0) return null;
  const present = eligible.filter((s) => s === "present").length;
  return Math.round((present / eligible.length) * 1000) / 10;
}

export function schoolDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function periodStart(period: "day" | "week" | "month" | "year", now = new Date()): string {
  const date = schoolDate(now);
  const d = new Date(`${date}T12:00:00Z`);
  if (period === "week") d.setUTCDate(d.getUTCDate() - 6);
  if (period === "month") d.setUTCDate(1);
  if (period === "year") { d.setUTCMonth(0); d.setUTCDate(1); }
  return d.toISOString().slice(0, 10);
}

export function toCsv(rows: (string | number)[][]): string {
  return rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function downloadCsv(name: string, rows: (string | number)[][]) {
  const blob = new Blob(["\ufeff" + toCsv(rows)], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
