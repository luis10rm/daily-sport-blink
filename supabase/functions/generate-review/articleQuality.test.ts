import { describe, expect, it } from "bun:test";
import { getArticleQualityWarnings } from "./articleQuality.ts";

const paragraph = "To jest merytoryczny akapit artykułu technologicznego z konkretną odpowiedzią dla czytelnika. ";
const longContent = `${"<h2>Sekcja</h2>"}${`<p>${paragraph.repeat(110)}</p>`}`;

describe("getArticleQualityWarnings", () => {
  it("accepts a developed article with four H2 sections and three FAQ items", () => {
    const content = longContent.repeat(4);
    expect(getArticleQualityWarnings(content, [{ q: "P1", a: "O1" }, { q: "P2", a: "O2" }, { q: "P3", a: "O3" }])).toEqual([]);
  });

  it("warns when the article is too short for the 1200-2200 word format", () => {
    const warnings = getArticleQualityWarnings("<h2>Temat</h2><p>Krótki wpis.</p>", []);
    expect(warnings.some((warning) => warning.includes("1200-2200"))).toBe(true);
  });

  it("requires at least four H2 sections", () => {
    const warnings = getArticleQualityWarnings(longContent.repeat(3), [{}, {}, {}]);
    expect(warnings.some((warning) => warning.includes("4 sekcje H2"))).toBe(true);
  });

  it("requires at least three FAQ questions", () => {
    const warnings = getArticleQualityWarnings(longContent.repeat(4), [{}, {}]);
    expect(warnings.some((warning) => warning.includes("co najmniej 3 pytania FAQ"))).toBe(true);
  });
});
