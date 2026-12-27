import * as en from "./content.en";
import * as tr from "./content.tr";

// The knowledge graph links every job and publication to the topics its own text mentions, so it
// follows the resume by itself: a new job or paper joins the graph as soon as it is in the content
// files. Matching always runs on the English text; labels follow the page language.
export type TopicArea = "ot" | "ai" | "dev";
type Topic = { id: string; area: TopicArea; label: string | { en: string; tr: string }; pattern: RegExp };

export const topics: Topic[] = [
  { id: "plc", area: "ot", label: "PLC", pattern: /\bPLC/ },
  { id: "scada", area: "ot", label: "SCADA", pattern: /SCADA/ },
  { id: "mes", area: "ot", label: "MES", pattern: /\bMES\b/ },
  { id: "sap", area: "ot", label: "SAP / ERP", pattern: /\bSAP\b|\bERP\b/ },
  { id: "opcua", area: "ot", label: "OPC UA", pattern: /OPC UA/ },
  { id: "mqtt", area: "ot", label: "MQTT", pattern: /MQTT/ },
  { id: "modbus", area: "ot", label: "Modbus", pattern: /Modbus/ },
  { id: "uns", area: "ot", label: "Unified Namespace", pattern: /Unified Namespace/ },
  { id: "twin", area: "ot", label: { en: "Digital Twin", tr: "Dijital İkiz" }, pattern: /digital twin/i },
  { id: "security", area: "ot", label: "IEC 62443", pattern: /IEC 62443/ },
  { id: "sql", area: "dev", label: "MS SQL", pattern: /MS SQL/ },
  { id: "node", area: "dev", label: "Node.js", pattern: /Node\.js/ },
  { id: "react", area: "dev", label: "React", pattern: /\bReact\b/ },
  { id: "rest", area: "dev", label: "REST API", pattern: /REST API/ },
  { id: "bi", area: "ai", label: "Power BI", pattern: /Power BI/ },
  { id: "spc", area: "ai", label: "SPC", pattern: /\bSPC\b/ },
  { id: "ml", area: "ai", label: { en: "Machine Learning", tr: "Makine Öğrenmesi" }, pattern: /\bML\b|machine learning|LSTM/i },
  { id: "predictive", area: "ai", label: { en: "Predictive Maintenance", tr: "Kestirimci Bakım" }, pattern: /predictive.maintenance/i },
  { id: "anomaly", area: "ai", label: { en: "Fault Detection", tr: "Arıza Tespiti" }, pattern: /anomaly|fault detection/i },
  { id: "vision", area: "ai", label: { en: "Computer Vision", tr: "Bilgisayarlı Görü" }, pattern: /computer.vision/i },
  { id: "genai", area: "ai", label: "GenAI", pattern: /GenAI/ },
  { id: "energy", area: "ai", label: { en: "Energy", tr: "Enerji" }, pattern: /energy|electricity/i },
  { id: "robotics", area: "ot", label: { en: "Robotics", tr: "Robotik" }, pattern: /robot/i },
  { id: "lora", area: "ot", label: "LoRa", pattern: /LoRa/ },
  { id: "signal", area: "ai", label: { en: "Signal Processing", tr: "Sinyal İşleme" }, pattern: /digital filters|phonocardiogram/i },
];

/** What is searched: every job, then every publication */
export const sources = [
  ...en.experience.map((job) => ({ kind: "job" as const, year: yearOf(job.date), text: [job.title, ...job.bullets].join(" ") })),
  ...en.publications.map((paper) => ({ kind: "publication" as const, year: yearOf(paper.date), text: paper.topic })),
];

function yearOf(date: string) {
  return Number(date.match(/\d{4}/)?.[0]);
}

export type GraphNode = {
  id: string;
  kind: "job" | "publication" | "topic";
  label: string;
  title: string;
  meta?: string;
  slug?: string;
  area?: TopicArea;
  /** The year it joined the map; `from` is the job or publication that brought a topic along */
  since: number;
  from?: string;
};
export type Graph = { nodes: GraphNode[]; links: [number, number][] };

export function buildGraph(lang: "en" | "tr"): Graph {
  const local = { en, tr }[lang];
  const own: GraphNode[] = [
    ...local.experience.map((job, i) => {
      const since = sources[i].year;
      return { id: `job-${i}`, kind: "job" as const, label: `${job.company.split(/[/,]/)[0].trim()} ${since}`, title: job.title, meta: `${job.company} · ${job.date}`, since };
    }),
    ...local.publications.map((paper, i) => ({
      id: paper.slug,
      kind: "publication" as const,
      label: paper.graphLabel,
      title: paper.graphLabel,
      meta: `${paper.title} · ${paper.date}`,
      slug: paper.slug,
      since: sources[en.experience.length + i].year,
    })),
  ];
  const used = topics.filter((topic) => sources.some((s) => topic.pattern.test(s.text)));
  const nodes: GraphNode[] = [
    ...own,
    ...used.map(({ id, label, area, pattern }) => {
      const text = typeof label === "string" ? label : label[lang];
      // Both lists run from new to old, so the last match of the earliest year is the first use
      const first = own.filter((_, i) => pattern.test(sources[i].text)).reduce((a, b) => (b.since <= a.since ? b : a));
      return { id, kind: "topic" as const, label: text, title: text, area, since: first.since, from: first.id };
    }),
  ];
  const links = sources.flatMap((s, i) => used.flatMap((topic, k): [number, number][] => (topic.pattern.test(s.text) ? [[i, sources.length + k]] : [])));
  return { nodes, links };
}
