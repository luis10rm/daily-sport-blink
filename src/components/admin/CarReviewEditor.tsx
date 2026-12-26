import { CAR_FIELDS, normalizeCarReview, type CarReview } from "@/lib/carReview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Car } from "lucide-react";

export function CarReviewEditor({ value, onChange }: {value: CarReview | undefined; onChange: (value: CarReview) => void}) {
  const car = normalizeCarReview(value);
  const set = (key: keyof CarReview, val: string | boolean) => onChange({...car, [key]: val});
  const groups = [["identity", "Testowany egzemplarz"], ["specs", "Dane producenta i ceny"], ["test", "Nasz test — pomiary i praktyczne wnioski"], ["dealer", "Partner / Dealer"]] as const;
  return <Card className="border-border" data-testid="car-review-editor">
    <CardHeader><CardTitle className="flex items-center gap-2"><Car className="h-5 w-5"/>Recenzja samochodowa</CardTitle><p className="text-sm text-muted-foreground">Dane konkretnego auta, którym jeździliście. Puste pola nie pojawią się w artykule. Nie wpisuj pomiarów, których nie wykonano.</p></CardHeader>
    <CardContent className="space-y-8">
      {groups.map(([group, title]) => <section key={group} className="space-y-4">
        <h3 className="font-semibold">{title}</h3>
        {group === "dealer" && <div className="flex items-center gap-3"><Switch id="car-partner" checked={car.partnerEnabled === true} onCheckedChange={v=>set("partnerEnabled",v)}/><Label htmlFor="car-partner">Samochód udostępniony przez salon</Label></div>}
        {(group !== "dealer" || car.partnerEnabled) && <>
          <div className="grid gap-4 sm:grid-cols-2">{CAR_FIELDS[group].map(([key,label]) => <div key={key} className="space-y-1.5"><Label htmlFor={`car-${key}`}>{label}</Label>{["conditions","multimedia","bestFor","notFor","dailyUse","offerTerms","offer"].includes(key) ? <Textarea id={`car-${key}`} value={car[key] || ""} onChange={e=>set(key,e.target.value)}/> : <Input id={`car-${key}`} className="min-h-11" type={key === "offerUntil" ? "date" : "text"} value={car[key] || ""} onChange={e=>set(key,e.target.value)}/>}</div>)}</div>
          {group === "dealer" && <>
            <div className="flex items-start gap-3"><Switch id="car-independent" checked={car.independent === true} onCheckedChange={v=>set("independent",v)}/><Label htmlFor="car-independent">Potwierdzam: salon nie miał wpływu na treść, ocenę ani werdykt. To zdanie zostanie pokazane czytelnikom.</Label></div>
            <div className="flex items-start gap-3"><Switch id="car-exclusive" checked={car.exclusive === true} onCheckedChange={v=>set("exclusive",v)}/><Label htmlFor="car-exclusive">Wyłączność reklamowa salonu w tym artykule (wymaga linku do jazdy próbnej lub oferty)</Label></div>
            <p className="text-sm text-muted-foreground">Oferta finansowania musi zawierać pełne warunki i datę ważności. Widget prowadzi do salonu — Szortsy nie zbierają danych kontaktowych czytelnika.</p>
            <div className="grid gap-4 sm:grid-cols-3">{[["dealerLogo","Logo salonu"],["bannerDesktop","Reklama desktop"],["bannerMobile","Reklama mobile"]].map(([key,label])=><div key={key} className="space-y-2"><p className="text-sm font-medium">{label}</p><ImageUploader value={car[key as keyof CarReview] as string || ""} onChange={url=>set(key as keyof CarReview,url)} onRemove={()=>set(key as keyof CarReview,"")} storagePath="car-partners" enableCrop allowAspectChange cropAspect={key === "dealerLogo" ? 1 : key === "bannerMobile" ? 4/3 : 4}/></div>)}</div>
          </>}
        </>}
      </section>)}
      <div className="rounded-card border border-border bg-muted/30 p-4 text-sm"><h3 className="font-semibold">Zdjęcia i treść, które pomagają wybrać auto</h3><p className="mt-2 text-muted-foreground">Dodaj własne zdjęcie całego auta, wnętrza, ekranów, tylnej kanapy i bagażnika do galerii artykułu. Podpisz, co pokazują. W tekście opisz komfort, multimedia i codzienne użytkowanie; w FAQ odpowiedz na konkretne pytania kupującego. Plusy i minusy oraz ocenę ustala redakcja, nie salon.</p></div>
    </CardContent>
  </Card>;
}
