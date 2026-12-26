export const CAR_FIELDS = {
  identity: [ ["make", "Marka"], ["model", "Model"], ["version", "Wersja wyposażenia"], ["year", "Rok modelowy"] ],
  specs: [ ["engine", "Silnik / rodzaj napędu"], ["power", "Moc (KM)"], ["torque", "Moment obrotowy (Nm)"], ["gearbox", "Skrzynia biegów"], ["drive", "Napęd na koła"], ["acceleration", "0–100 km/h według producenta (s)"], ["boot", "Bagażnik (l)"], ["battery", "Akumulator użytkowy (kWh)"], ["range", "Zasięg WLTP (km)"], ["basePrice", "Cena bazowa (zł brutto)"], ["testedPrice", "Cena testowanego egzemplarza (zł brutto)"], ["priceDate", "Data cennika"] ],
  test: [ ["testDates", "Termin testu"], ["distance", "Przebieg testu (km)"], ["conditions", "Warunki i metoda pomiarów"], ["cityConsumption", "Spalanie / zużycie w mieście (z jednostką)"], ["roadConsumption", "Spalanie / zużycie w trasie (z jednostką)"], ["motorwayConsumption", "Spalanie / zużycie na autostradzie (z jednostką)"], ["testedRange", "Zasięg zmierzony (km)"], ["charging", "Ładowanie: wynik i warunki testu"], ["multimedia", "Multimedia: CarPlay, Android Auto, kamery, obsługa"], ["bestFor", "Dla kogo jest to auto?"], ["notFor", "Komu go nie polecamy?"], ["dailyUse", "Codzienność: fotelik, bagaże, parkowanie, komfort"] ],
  dealer: [ ["dealerName", "Nazwa salonu"], ["dealerCity", "Miasto salonu"], ["dealerAddress", "Adres salonu"], ["dealerHours", "Godziny otwarcia"], ["dealerPhone", "Telefon do doradcy"], ["testDriveUrl", "Link do umówienia jazdy próbnej"], ["stockUrl", "Link do dostępnych samochodów"], ["mapUrl", "Link do dojazdu"], ["offer", "Treść oferty salonu"], ["offerTerms", "Warunki finansowania / oferty"], ["offerUntil", "Oferta ważna do (RRRR-MM-DD)"] ],
} as const;
export type CarField = typeof CAR_FIELDS[keyof typeof CAR_FIELDS][number][0];
export type CarReview = Partial<Record<CarField | "dealerLogo" | "bannerDesktop" | "bannerMobile", string>> & { partnerEnabled?: boolean; independent?: boolean; exclusive?: boolean };
export function isCarReview(type: string | undefined, categorySlug: string | undefined) {
  return type === "review" && categorySlug === "samochody";
}
export function safeCarUrl(value?: string) {
  try { const u = new URL(value || ""); return ["https:", "http:"].includes(u.protocol) ? value!.trim() : undefined; } catch { return undefined; }
}
export function normalizeCarReview(raw: unknown): CarReview {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const source = raw as Record<string, unknown>, out: CarReview = {};
  for (const [key] of Object.values(CAR_FIELDS).flat()) if (typeof source[key] === "string" && source[key].trim()) out[key] = source[key].trim();
  for (const key of ["dealerLogo", "bannerDesktop", "bannerMobile"] as const) if (typeof source[key] === "string" && safeCarUrl(source[key] as string)) out[key] = (source[key] as string).trim();
  for (const key of ["partnerEnabled", "independent", "exclusive"] as const) out[key] = source[key] === true;
  return out;
}
export const hasCarPartner = (car: CarReview) => !!(car.partnerEnabled && car.dealerName?.trim());
export const carExclusive = (car: CarReview) => hasCarPartner(car) && car.exclusive === true && !!safeCarUrl(car.testDriveUrl || car.stockUrl);
export function currentCarOffer(car: CarReview, today = new Intl.DateTimeFormat("sv-SE", {timeZone: "Europe/Warsaw"}).format(new Date())) {
  return !car.offerUntil || (/^\d{4}-\d{2}-\d{2}$/.test(car.offerUntil) && car.offerUntil >= today);
}
/** Insert between complete top-level blocks, never inside a paragraph, list or table. */
export function splitCarContent(html: string): [string, string] {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const blocks = Array.from(doc.body.childNodes);
  const middle = Math.ceil(blocks.length / 2);
  // Keep a section heading with the following paragraph.
  const index = blocks[middle - 1] instanceof Element && /^H[1-6]$/.test((blocks[middle - 1] as Element).tagName) ? middle - 1 : middle;
  const serialize = (nodes: ChildNode[]) => { const box = doc.createElement("div"); nodes.forEach(n => box.appendChild(n.cloneNode(true))); return box.innerHTML; };
  return [serialize(blocks.slice(0, index)), serialize(blocks.slice(index))];
}
