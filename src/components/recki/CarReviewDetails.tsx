import { Car, Gauge, Fuel, Briefcase, Banknote, Phone, MapPin, ArrowUpRight, ShieldCheck } from "lucide-react";
import { CAR_FIELDS, currentCarOffer, hasCarPartner, safeCarUrl, splitCarContent, type CarReview } from "@/lib/carReview";
import { logAdClick } from "@/lib/adClicks";

const actionClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-border px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary touch-manipulation";
function DealerLink({url, children, primary = false}: {url?: string; children: React.ReactNode; primary?: boolean}) {
  const href = safeCarUrl(url);
  return href ? <a href={href} target="_blank" rel="sponsored noopener noreferrer" className={`${actionClass} ${primary ? "border-primary bg-primary text-primary-foreground" : ""}`} onClick={()=>logAdClick({adType: "banner", variant: "car_dealer", targetUrl: href})}>{children}<ArrowUpRight className="h-4 w-4"/></a> : null;
}
export function CarPartnerNote({car}: {car: CarReview}) {
  if (!hasCarPartner(car)) return null;
  return <aside className="mb-6 flex gap-3 rounded-card border border-border bg-card p-4 text-sm"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-foreground"/><div><p>Samochód do testu udostępnił salon <strong>{car.dealerName}</strong>{car.dealerCity ? ` w ${car.dealerCity}` : ""}.</p>{car.independent && <p className="mt-1 text-muted-foreground">Partner nie miał wpływu na treść, ocenę ani werdykt redakcji.</p>}</div></aside>;
}
export function CarSpecs({car}: {car: CarReview}) {
  const tiles = [ [Gauge, "Silnik i moc", [car.engine, car.power ? `${car.power} KM` : ""].filter(Boolean).join(" · ")], [Gauge,"0–100 km/h",car.acceleration ? `${car.acceleration} s (producent)` : ""], [Fuel,"Zużycie w naszym teście",car.cityConsumption || car.roadConsumption], [Briefcase,"Bagażnik",car.boot ? `${car.boot} l` : ""], [Banknote,"Testowany egzemplarz",car.testedPrice ? `${car.testedPrice} zł brutto` : ""] ] as const;
  const details = [...CAR_FIELDS.identity, ...CAR_FIELDS.specs].filter(([key])=>car[key]);
  const tests = CAR_FIELDS.test.filter(([key])=>car[key]);
  if (!details.length && !tests.length) return null;
  return <section className="mb-8 space-y-4" aria-label="Dane testowanego samochodu">
    {!!tiles.filter(([, , value])=>value).length && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{tiles.filter(([, , value])=>value).map(([Icon,label,value])=><div key={label} className="rounded-card border border-border bg-card p-4"><Icon className="mb-3 h-5 w-5 text-foreground"/><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 break-words text-sm font-semibold">{value}</p></div>)}</div>}
    {!!details.length && <details className="rounded-card border border-border bg-card p-4"><summary className="min-h-11 cursor-pointer font-semibold focus-visible:outline focus-visible:outline-primary">Testowany egzemplarz — pełna specyfikacja</summary><p className="mb-3 text-sm text-muted-foreground">Dane producenta. Ceny według wskazanego cennika; nie są ofertą sprzedaży.</p><dl className="grid gap-4 sm:grid-cols-2">{details.map(([key,label])=><div key={key}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 break-words text-sm font-medium">{car[key]}</dd></div>)}</dl></details>}
    {!!tests.length && <div className="rounded-card border border-border bg-card p-5"><h2 className="flex items-center gap-2 text-xl font-bold"><Car className="h-5 w-5"/>Jak sprawdziliśmy to auto</h2><dl className="mt-4 grid gap-4 sm:grid-cols-2">{tests.map(([key,label])=><div key={key} className={['multimedia','conditions','dailyUse'].includes(key) ? 'sm:col-span-2' : ''}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-1 whitespace-pre-line break-words">{car[key]}</dd></div>)}</dl></div>}
  </section>;
}
export function CarDealerCard({car, compact = false}: {car: CarReview; compact?: boolean}) {
  if (!hasCarPartner(car)) return null;
  const phone = car.dealerPhone?.replace(/[^\d+]/g, "");
  return <aside className="my-8 rounded-block border border-border bg-card p-5 sm:p-6" aria-label={compact ? "Jazda próbna u partnera" : "Salon udostępniający samochód"}>
    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Partner materiału · reklama</p>
    <div className="flex items-center gap-4">{car.dealerLogo && <img src={car.dealerLogo} alt={`Logo ${car.dealerName}`} loading="lazy" className="h-14 w-20 rounded-control bg-white object-contain p-2"/>}<div><h2 className="text-xl font-bold">{compact ? "Sprawdź to auto podczas jazdy próbnej" : car.dealerName}</h2><p className="text-sm text-muted-foreground">{compact ? [car.dealerName,car.dealerCity].filter(Boolean).join(" · ") : car.dealerCity}</p></div></div>
    {!compact && <div className="mt-4 space-y-1 text-sm text-muted-foreground">{car.dealerAddress && <p>{car.dealerAddress}</p>}{car.dealerHours && <p>Godziny otwarcia: {car.dealerHours}</p>}</div>}
    {currentCarOffer(car) && car.offer && <div className="mt-4"><p className="whitespace-pre-line">{car.offer}</p>{car.offerTerms && <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{car.offerTerms}</p>}{car.offerUntil && <p className="mt-1 text-xs text-muted-foreground">Oferta ważna do {car.offerUntil}</p>}</div>}
    <div className="mt-5 flex flex-wrap gap-3"><DealerLink url={car.testDriveUrl} primary>Umów jazdę próbną</DealerLink><DealerLink url={car.stockUrl}>Zobacz dostępne auta</DealerLink>{phone && <a className={actionClass} href={`tel:${phone}`}><Phone className="h-4 w-4"/>Zadzwoń do salonu</a>}{!compact && <DealerLink url={car.mapUrl}><MapPin className="h-4 w-4"/>Wyznacz trasę</DealerLink>}</div>
  </aside>;
}
export function CarDealerBanner({car}: {car: CarReview}) {
  const href = safeCarUrl(car.testDriveUrl || car.stockUrl);
  if (!hasCarPartner(car) || !href) return null;
  const desktop = car.bannerDesktop || car.bannerMobile, mobile = car.bannerMobile || car.bannerDesktop;
  if (!desktop) return <CarDealerCard car={car} compact/>;
  return <aside className="my-6" aria-label="Reklama salonu"><p className="mb-2 text-xs text-muted-foreground">Reklama · {car.dealerName}</p><a href={href} target="_blank" rel="sponsored noopener noreferrer" className="block overflow-hidden rounded-card border border-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary" onClick={()=>logAdClick({adType:"banner",variant:"car_dealer",targetUrl:href})}><picture><source media="(max-width: 767px)" srcSet={mobile}/><img src={desktop} alt={`Oferta salonu ${car.dealerName} — sprawdź samochód`} className="max-h-96 w-full object-contain" loading="lazy"/></picture></a></aside>;
}
export function CarReviewBody({html, car}: {html: string; car: CarReview}) {
  const [before, after] = splitCarContent(html);
  return <><div className="prose prose-lg dark:prose-invert max-w-none" dangerouslySetInnerHTML={{__html:before}}/><CarDealerCard car={car} compact/><div className="prose prose-lg dark:prose-invert max-w-none mb-8" dangerouslySetInnerHTML={{__html:after}}/></>;
}
