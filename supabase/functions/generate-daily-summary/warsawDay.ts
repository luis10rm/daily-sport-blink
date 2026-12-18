// The daily summary groups news by PUBLICATION day in Polish time, not by UTC day
// and not by the day the described events happened.
const TZ = "Europe/Warsaw";

/** Offset of Polish time from UTC, in minutes, at the given instant. */
function warsawOffsetMinutes(utcMs: number): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - utcMs) / 60000);
}

function warsawMidnightUtcMs(year: number, month: number, day: number): number {
  const wallClock = Date.UTC(year, month - 1, day);
  let result = wallClock - warsawOffsetMinutes(wallClock) * 60000;
  // Re-check at the computed instant so days around a DST change stay exact.
  result = wallClock - warsawOffsetMinutes(result) * 60000;
  return result;
}

/** Start (inclusive) and end (exclusive) of a YYYY-MM-DD day in Polish time, as UTC ISO strings. */
export function warsawDayRange(date: string): { startIso: string; endIso: string } {
  const [y, m, d] = date.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return {
    startIso: new Date(warsawMidnightUtcMs(y, m, d)).toISOString(),
    endIso: new Date(
      warsawMidnightUtcMs(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate()),
    ).toISOString(),
  };
}

export function formatPolishDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("pl-PL", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export const DATE_RULES_MARKER = "DATY I OKREŚLENIA CZASU";

// Appended to any prompt that lacks it, so the rule holds even after the prompt is edited in settings.
export const DATE_RULES = `${DATE_RULES_MARKER} (OBOWIĄZKOWE):
- Data podana w danych wejściowych to DATA PUBLIKACJI newsów (czas polski). To NIE jest data opisywanych wydarzeń — wiele newsów dotyczy wydarzeń z wcześniejszych dni albo zapowiada przyszłe.
- Datę wydarzenia podawaj wyłącznie wtedy, gdy jest wprost zapisana w tytule lub opisie danego newsa — dokładnie tak, jak tam podano.
- Jeśli news nie podaje daty wydarzenia, opisuj je neutralnie (np. „w meczu Pucharu Króla”, „w trwającym turnieju”). Nie pisz „dziś”, „dzisiaj”, „wczoraj”, „jutro”, „dziś wieczorem”, „tego dnia” ani „X grudnia przyniósł…”.
- Nie używaj nazw dni tygodnia, chyba że dzień tygodnia jest wprost w tytule lub opisie newsa. Nigdy nie wyliczaj ani nie zgaduj dnia tygodnia z daty.
- Nie zakładaj, że turniej, mecz lub seria zaczęły się albo skończyły w dniu publikacji.
- Data w tytule i we wstępie to data wydania podsumowania (np. „Sport 16.12.2026: …”), a nie data wydarzeń. Pisz o „najważniejszych tematach dnia”, nie o „wydarzeniach z dzisiaj”.`;

export function withDateRules(prompt: string): string {
  return prompt.includes(DATE_RULES_MARKER) ? prompt : `${prompt}\n\n${DATE_RULES}`;
}
