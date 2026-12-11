export const TECH_ARTICLE_TARGET_WORDS = "1200-2200";
export const TECH_ARTICLE_MIN_WORDS = 1000;

const countWords = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

export function getArticleQualityWarnings(content: unknown, faq: unknown): string[] {
  const html = typeof content === "string" ? content : "";
  const words = countWords(html);
  const headings = (html.match(/<h2[\s>]/gi) ?? []).length;
  const faqCount = Array.isArray(faq) ? faq.length : 0;
  const warnings: string[] = [];

  if (words < TECH_ARTICLE_MIN_WORDS) {
    warnings.push(
      `Artykuł ma ok. ${words} słów — dla długiego artykułu informacyjnego celuj w ${TECH_ARTICLE_TARGET_WORDS}. Uzupełnij go o merytoryczne sekcje.`,
    );
  }
  if (headings < 4) {
    warnings.push("Artykuł ma mniej niż 4 sekcje H2 — dodaj logiczne nagłówki odpowiadające kolejnym pytaniom czytelnika.");
  }
  if (faqCount < 3) {
    warnings.push("Dodaj co najmniej 3 pytania FAQ, które rozwijają temat i odpowiadają na realne pytania z wyszukiwarki.");
  }

  return warnings;
}
