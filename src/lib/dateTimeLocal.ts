// A <input type="datetime-local"> shows and returns wall-clock time in the editor's own time zone.
// Filling it from toISOString() (UTC) stored every publication time shifted by the UTC offset.
const pad = (n: number) => String(n).padStart(2, "0");

/** YYYY-MM-DD of the given moment in the browser's time zone. */
export const toLocalDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** YYYY-MM-DDTHH:mm of the given moment in the browser's time zone, for datetime-local inputs. */
export const toDateTimeLocal = (date: Date): string =>
  `${toLocalDate(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
