import type { Language } from "../types/language.types";

const displayNames = new Intl.DisplayNames(["en"], { type: "language", languageDisplay: "standard" });

export function getLanguages(codes: string[]): Language[] {
  const languages: Language[] = [];
  for (const code of new Set(codes)) {
    try {
      const name = displayNames.of(code);
      if (name) languages.push({ code, name });
    } catch {
      // Ignore malformed locale metadata without losing the rest of the catalog.
    }
  }
  return languages.sort((a, b) => a.name.localeCompare(b.name, "en"));
}

export function countWords(text: string, language: string) {
  const segmenter = new Intl.Segmenter(language || "en", { granularity: "word" });
  return Array.from(segmenter.segment(text)).filter(segment => segment.isWordLike).length;
}
