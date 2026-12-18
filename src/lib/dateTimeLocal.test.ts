process.env.TZ = "Europe/Warsaw";
import { describe, expect, test } from "bun:test";
import { toDateTimeLocal, toLocalDate } from "./dateTimeLocal";

describe("editor publication time (Polish time)", () => {
  test("the editor shows Polish wall-clock time and saving it keeps the same moment", () => {
    const moment = new Date("2026-12-16T22:28:00.000Z"); // 23:28 in Poland
    expect(toDateTimeLocal(moment)).toBe("2026-12-16T23:28");
    expect(new Date(toDateTimeLocal(moment)).toISOString()).toBe(moment.toISOString());
  });

  test("00:15 Polish time is the new day, not the previous one", () => {
    const moment = new Date("2026-12-15T23:15:00.000Z");
    expect(toDateTimeLocal(moment)).toBe("2026-12-16T00:15");
    expect(toLocalDate(moment)).toBe("2026-12-16");
  });

  test("a day picked in the calendar (local midnight) stays that day", () => {
    expect(toLocalDate(new Date(2026, 11, 16))).toBe("2026-12-16");
  });
});
