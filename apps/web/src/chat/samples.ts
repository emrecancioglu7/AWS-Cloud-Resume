import * as en from "../data/content.en";
import * as tr from "../data/content.tr";
import { articlePath, articles, type ArticleId } from "../data/articles";
import { listEntries, listPage } from "../data/listPages";
import { projectPages, projectPath } from "../data/projectPages";
import { servicePages, servicePath } from "../data/servicePages";
import type { Language } from "../i18n/LanguageContext";
import type { Answer, ChatLink } from "./ask";
import { chatText } from "./text";

// Sample answers for `npm run dev` without the local assistant (see ask.ts); never part of a build. Everything comes
// from texts that are already on the site.
type Sample = Answer & { question: string; words: string };

const content = { en, tr };

function buildSamples(lang: Language): Sample[] {
  const { faq, services, publications } = content[lang];
  const pick = (english: string, turkish: string) => (lang === "en" ? english : turkish);
  const home = lang === "en" ? "/" : "/tr";
  const article = (id: ArticleId): ChatLink => {
    const found = articles.find((a) => a.id === id)!;
    return { to: articlePath(found, lang), label: found[lang].title };
  };
  const service = (icon: string): ChatLink => ({ to: servicePath(servicePages.find((page) => page.icon === icon)!, lang), label: services.find((s) => s.icon === icon)!.title });
  const project = (id: string): ChatLink => {
    const page = projectPages.find((p) => p.id === id)!;
    return { to: projectPath(page, lang), label: page[lang].seoTitle };
  };
  const bullets = (titles: string[]) => titles.map((title) => `• ${title}`).join("\n");

  // In the order of `faq`
  const faqLinks: ChatLink[][] = [
    [
      { to: `${home}#about`, label: pick("About", "Hakkımda") },
      { to: `${home}#resume`, label: pick("Resume", "Özgeçmiş") },
    ],
    [article("uns"), service("cpu")],
    [article("legacyPlc"), service("cpu")],
    [article("segmentation"), { to: `${home}#security`, label: pick("Cybersecurity", "Siber güvenlik") }],
    [article("maintenance"), project("maintenance")],
    [service("server"), project("vision")],
    [service("book")],
    [{ to: `${home}#services`, label: pick("Services and project process", "Hizmetler ve proje süreci") }],
  ];
  const faqWords = [
    pick("experience job role background", "deneyim görev özgeçmiş"),
    "uns unified namespace",
    pick("legacy plc machine", "plc makine"),
    pick("network security attack", "siber güvenlik saldırı"),
    pick("failure vibration", "arıza titreşim"),
    pick("camera safety", "kamera güvenliği"),
    pick("electricity meter", "elektrik sayaç"),
    pick("start transformation", "başlangıç dönüşüm"),
  ];
  const fromFaq = faq.map(({ question, answer }, i) => ({ question, text: answer, words: faqWords[i], links: faqLinks[i] }));

  const own: Sample[] = [
    {
      question: pick("Which projects has Emre worked on?", "Emre hangi projelerde çalıştı?"),
      words: pick("project work built portfolio", "proje çalışma geliştirme portföy"),
      text: `${pick("These projects are described in detail on the site:", "Sitede ayrıntılı olarak anlatılan projeler şunlardır:")}\n${bullets(listEntries("projects", lang, content[lang]).map(({ title }) => title))}`,
      links: [{ to: listPage("projects")[lang].path, label: pick("All projects", "Tüm projeler") }],
    },
    {
      question: pick("Which services are offered?", "Hangi hizmetler sunuluyor?"),
      words: pick("service offer consulting help", "hizmet danışmanlık destek sunmak"),
      text: `${pick("Five services are offered to manufacturing plants:", "Üretim tesislerine beş hizmet sunulmaktadır:")}\n${bullets(services.map(({ title }) => title))}`,
      links: [{ to: listPage("services")[lang].path, label: pick("All services", "Tüm hizmetler") }],
    },
    {
      question: pick("What has Emre published?", "Emre'nin bilimsel yayınları nelerdir?"),
      words: pick("publication paper scientific research", "yayın makale bildiri bilimsel araştırma"),
      text: `${pick("The publications cover these topics:", "Yayınların konuları şunlardır:")}\n${bullets(publications.map(({ topic }) => topic))}`,
      links: [{ to: listPage("publications")[lang].path, label: pick("All publications", "Tüm yayınlar") }],
    },
    {
      question: pick("How can I get in touch?", "Nasıl iletişime geçebilirim?"),
      words: pick("contact mail reach touch", "iletişim posta mail ulaşmak"),
      text: pick("The quickest way is by e-mail. A short description of your need or question is enough.", "En kısa yol e-postadır. İhtiyacınızı veya sorunuzu kısaca yazmanız yeterlidir."),
      links: [{ to: `${home}#contact`, label: pick("Contact", "İletişim") }],
      canMail: true,
    },
  ];
  return [...own, ...fromFaq];
}

const samples: Record<Language, Sample[]> = { en: buildSamples("en"), tr: buildSamples("tr") };

// Words that say nothing about the subject
const COMMON = new Set(["emre", "emren", "çancı", "nedir", "neler", "nasıl", "hangi", "olarak", "olara", "için", "what", "which", "does", "have", "with", "from", "about", "this", "that", "your", "work", "works", "hakkı", "mıdır", "bilgi", "ediyo", "edili", "yapıl", "been"]);

/** The beginnings of the words, so that endings make no difference */
function stems(text: string, lang: Language) {
  const words = text.toLocaleLowerCase(lang).match(/\p{L}+/gu) ?? [];
  return new Set(words.filter((word) => word.length > 3 || word === "uns" || word === "plc").map((word) => word.slice(0, 5)).filter((stem) => !COMMON.has(stem)));
}

/** The sample whose question shares the most words with what the visitor wrote */
export function findSample(question: string, lang: Language): Sample | undefined {
  const exact = samples[lang].find((s) => s.question === question);
  if (exact) return exact;
  const asked = stems(question, lang);
  let best: Sample | undefined;
  let most = 0;
  for (const sample of samples[lang]) {
    const shared = [...stems(`${sample.question} ${sample.words}`, lang)].filter((stem) => asked.has(stem)).length;
    if (shared > most) [best, most] = [sample, shared];
  }
  return best;
}

const THINKING_MS = 900;

export async function sampleAnswer(question: string, lang: Language): Promise<Answer> {
  await new Promise((resolve) => setTimeout(resolve, THINKING_MS));
  const { text, links, canMail = false } = findSample(question, lang) ?? { text: chatText[lang].unknown, links: [], canMail: true };
  return { text, links, canMail, isSample: true };
}
