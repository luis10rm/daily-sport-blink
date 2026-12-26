import { describe, expect, test } from "bun:test";
import { isCarReview, normalizeCarReview, carExclusive, hasCarPartner, safeCarUrl, currentCarOffer } from "./carReview";
describe("car review rules", () => {
  test("panel only for reviews in Samochody", () => {
    expect(isCarReview("review", "samochody")).toBe(true);
    for (const type of ["news", "article", "comparison"]) expect(isCarReview(type,"samochody")).toBe(false);
    expect(isCarReview("review","smartfony")).toBe(false);
    expect(isCarReview("review",undefined)).toBe(false);
  });
  test("partner requires explicit enabling and dealer name",()=>{
    expect(hasCarPartner({dealerName:"Salon"})).toBe(false);
    expect(hasCarPartner({partnerEnabled:true})).toBe(false);
    expect(hasCarPartner({partnerEnabled:true,dealerName:"Salon"})).toBe(true);
  });
  test("exclusive replacements require usable destination",()=>{
    const car = {partnerEnabled:true,dealerName:"Salon",exclusive:true};
    expect(carExclusive(car)).toBe(false);
    expect(carExclusive({...car,testDriveUrl:"javascript:alert(1)"})).toBe(false);
    expect(carExclusive({...car,testDriveUrl:"https://example.com/test"})).toBe(true);
    expect(carExclusive({...car,partnerEnabled:false,testDriveUrl:"https://example.com"})).toBe(false);
  });
  test("does not invent independence, measurements or specifications",()=>{
    expect(normalizeCarReview({model:"  Auto  ",power:undefined,independent:"true"})).toEqual({model:"Auto",partnerEnabled:false,independent:false,exclusive:false});
    expect(normalizeCarReview(null)).toEqual({});
  });
  test("unsafe destinations and images are rejected",()=>{
    expect(safeCarUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeCarUrl("https://dealer.example/test")).toBe("https://dealer.example/test");
    expect(normalizeCarReview({bannerDesktop:"data:text/html,hi"}).bannerDesktop).toBeUndefined();
  });
  test("expired commercial offer is hidden",()=>{
    expect(currentCarOffer({offerUntil:"2026-12-25"},"2026-12-26")).toBe(false);
    expect(currentCarOffer({offerUntil:"2026-12-26"},"2026-12-26")).toBe(true);
    expect(currentCarOffer({offerUntil:"not a date"},"2026-12-26")).toBe(false);
    expect(currentCarOffer({},"2026-12-26")).toBe(true);
  });
});
