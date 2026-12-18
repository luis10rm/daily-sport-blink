import { describe, expect, test } from "bun:test";
import { DATE_RULES_MARKER, formatPolishDate, warsawDayRange, withDateRules } from "./warsawDay";

const inRange = (iso: string, date: string) => {
  const { startIso, endIso } = warsawDayRange(date);
  return iso >= startIso && iso < endIso;
};

describe("daily summary day window (Europe/Warsaw publication day)", () => {
  test("16.12.2026 runs from Polish midnight to Polish midnight", () => {
    expect(warsawDayRange("2026-12-16")).toEqual({
      startIso: "2026-12-15T23:00:00.000Z",
      endIso: "2026-12-16T23:00:00.000Z",
    });
  });

  test("news published at 00:15 Polish time belongs to that day, not the previous one", () => {
    const published = "2026-12-15T23:15:00.000Z"; // 16.12 00:15 in Poland
    expect(inRange(published, "2026-12-16")).toBe(true);
    expect(inRange(published, "2026-12-15")).toBe(false);
  });

  test("news published at 23:45 Polish time stays in the same day", () => {
    expect(inRange("2026-12-16T22:45:00.000Z", "2026-12-16")).toBe(true);
    expect(inRange("2026-12-16T23:15:00.000Z", "2026-12-16")).toBe(false);
  });

  test("summer time and DST change days are handled", () => {
    expect(warsawDayRange("2026-07-01").startIso).toBe("2026-06-30T22:00:00.000Z");
    expect(warsawDayRange("2026-03-29")).toEqual({
      startIso: "2026-03-28T23:00:00.000Z",
      endIso: "2026-03-29T22:00:00.000Z",
    });
    expect(warsawDayRange("2026-10-25")).toEqual({
      startIso: "2026-10-24T22:00:00.000Z",
      endIso: "2026-10-25T23:00:00.000Z",
    });
  });

  test("the date label carries no weekday", () => {
    expect(formatPolishDate("2026-12-11")).toBe("11 grudnia 2026");
  });

  test("date rules are added once to a prompt that lacks them", () => {
    const once = withDateRules("Prompt z ustawień");
    expect(once).toContain(DATE_RULES_MARKER);
    expect(withDateRules(once)).toBe(once);
  });
});
