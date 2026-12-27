import type { Language } from "../i18n/LanguageContext";
import type { ModuleId } from "../scenes/platform/text";

// Estimates from the owner's own project list, rounded. Daily tasks count 250 working days a year.
// No company, line or person is named here, and no money: keep it that way.
export const HOURS_BEFORE = 3770;
export const HOURS_AFTER = 240;
export const HOURS_SAVED = 3500; // said as "about"
export const PROJECTS = 25;
export const DEPARTMENTS = 8;

/** Minutes one round of a task takes */
export type Saving = { task: Record<Language, string>; before: number; after: number };

export const moduleSavings: Partial<Record<ModuleId, Saving>> = {
  alarm: { task: { en: "Daily wait for data", tr: "Günlük veri bekleme" }, before: 60, after: 0 },
  shift: { task: { en: "Shift performance summary", tr: "Vardiya verim özeti" }, before: 234, after: 1 },
  margin: { task: { en: "Wait for the monthly report", tr: "Aylık rapor bekleme" }, before: 60, after: 1 },
  receivables: { task: { en: "Monthly risk review", tr: "Aylık risk takibi" }, before: 195, after: 33 },
  payables: { task: { en: "Wait for the monthly report", tr: "Aylık rapor bekleme" }, before: 60, after: 1 },
  savings: { task: { en: "Quarterly project review", tr: "3 aylık proje takibi" }, before: 3285, after: 136 },
  contract: { task: { en: "Contract summary", tr: "Sözleşme özeti" }, before: 15, after: 1 },
  purchasing: { task: { en: "Request for quotes, per item", tr: "Teklif süreci, kalem başına" }, before: 1.5, after: 0 },
  invoice: { task: { en: "Monthly invoice entry", tr: "Aylık fatura girişi" }, before: 165, after: 31 },
  energy: { task: { en: "Energy analysis", tr: "Enerji analizi" }, before: 405, after: 135 },
};

export function formatMinutes(minutes: number, lang: Language) {
  const [hour, minute] = lang === "tr" ? ["sa", "dk"] : ["h", "min"];
  if (!minutes) return lang === "tr" ? "otomatik" : "automatic";
  if (minutes >= 600) return `${Math.round(minutes / 60)} ${hour}`;
  if (minutes < 120) return `${minutes.toLocaleString(lang === "tr" ? "tr-TR" : "en-US")} ${minute}`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} ${hour}${rest ? ` ${rest} ${minute}` : ""}`;
}
