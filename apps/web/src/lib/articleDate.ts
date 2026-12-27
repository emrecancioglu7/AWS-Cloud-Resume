export function articleDate(date: string, lang: "en" | "tr") {
  return new Intl.DateTimeFormat(lang === "tr" ? "tr-TR" : "en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));
}
