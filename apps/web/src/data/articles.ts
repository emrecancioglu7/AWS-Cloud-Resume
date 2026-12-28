import type { ServiceSceneName } from "../scenes/text.ts";

// What every page needs to know about the articles (/articles/<slug>, /tr/yazilar/<slug>); their texts are in
// articleTexts.{en,tr}.ts and load only with an article.
/** The moving pictures in scenes/article: first the covers, then the scenes in the texts */
export type ArticleSceneName =
  | "gateway" | "hub" | "oee" | "zones" | "health" | "protocols" | "floors"
  | "methods" | "value" | "network" | "temperature" | "connections" | "lines" | "calculator" | "spread" | "links" | "strategies" | "threshold" | "payload" | "readers" | "questions" | "orderflow";

export type ArticleId = "scadaMesErp" | "mqttOpcUa" | "oee" | "segmentation" | "maintenance" | "legacyPlc" | "uns";

type ArticleHead = {
  slug: string;
  title: string;
  /** Title for search engines, without the name */
  seoTitle: string;
  /** For search engines and the list, 160 characters at most */
  description: string;
  /** What the moving picture at the top shows */
  coverLabel: string;
};

export type Article = {
  id: ArticleId;
  /** YYYY-MM-DD. Change `updated` only when the text changes. */
  published: string;
  updated: string;
  /** The moving picture at the top and on the card in the list */
  cover: ArticleSceneName;
  /** The service and the publication on the same subject; both link back to the article */
  service: ServiceSceneName;
  publication?: string;
  en: ArticleHead;
  tr: ArticleHead;
};

type Lang = "en" | "tr";

export const articleList = {
  en: {
    path: "/articles",
    title: "Technical Articles",
    intro: "Technical articles on data infrastructure, OT digitalization and AI in production plants, based on field experience.",
  },
  tr: {
    path: "/tr/yazilar",
    title: "Teknik Yazılar",
    intro: "Üretim tesislerinde veri altyapısı, OT dijitalleşmesi ve yapay zeka üzerine, saha deneyimine dayanan teknik yazılar.",
  },
};

// Newest first
export const articles: readonly Article[] = [
  {
    id: "scadaMesErp",
    published: "2026-12-28",
    updated: "2026-12-28",
    cover: "floors",
    service: "cpu",
    en: {
      slug: "scada-vs-mes-vs-erp",
      title: "What is the difference between SCADA, MES and ERP?",
      seoTitle: "SCADA vs MES vs ERP: What Is the Difference?",
      description: "SCADA supervises the process, MES runs production and ERP runs the business. How they differ, a sample work order, who owns which data, where to start.",
      coverLabel: "Animation: a work order travels from ERP to MES and on to the machine; the production result returns the same way.",
    },
    tr: {
      slug: "scada-mes-erp-farki",
      title: "SCADA, MES ve ERP arasındaki fark nedir?",
      seoTitle: "SCADA, MES ve ERP Arasındaki Fark Nedir?",
      description: "SCADA prosesi, MES üretimin yürütülmesini, ERP işletmeyi yönetir. Üç sistemin farkı, örnek bir iş emri, veri sahipliği ve hangisiyle başlanacağı.",
      coverLabel: "Animasyon: bir iş emri ERP'den MES'e, oradan makineye iner; üretim sonucu aynı yoldan geri döner.",
    },
  },
  {
    id: "mqttOpcUa",
    published: "2026-12-27",
    updated: "2026-12-27",
    cover: "protocols",
    service: "cpu",
    publication: "unified-namespace-mqtt-opc-ua-2024",
    en: {
      slug: "mqtt-vs-opc-ua",
      title: "MQTT or OPC UA? How they differ and when to use which",
      seoTitle: "MQTT vs OPC UA: Differences and When to Use",
      description: "How MQTT and OPC UA differ, when to choose which, how to use them together in a plant, the security settings that matter, and the most common mistakes.",
      coverLabel: "Animation: data from a machine reaches a gateway over OPC UA and is distributed from there to many systems over MQTT.",
    },
    tr: {
      slug: "mqtt-mi-opc-ua-mi",
      title: "MQTT mi, OPC UA mı? Farkları ve hangisinin ne zaman kullanılacağı",
      seoTitle: "MQTT mi, OPC UA mı? Farkları ve Seçimi",
      description: "MQTT ve OPC UA arasındaki farklar, hangisinin ne zaman seçileceği, ikisinin birlikte nasıl kullanılacağı, güvenlik önlemleri ve sık yapılan hatalar.",
      coverLabel: "Animasyon: bir makinenin verisi OPC UA ile ağ geçidine gelir, oradan MQTT ile birçok sisteme dağılır.",
    },
  },
  {
    id: "oee",
    published: "2026-12-27",
    updated: "2026-12-27",
    cover: "oee",
    service: "cpu",
    en: {
      slug: "what-is-oee",
      title: "What is OEE? Calculating it correctly from machine data, and common mistakes",
      seoTitle: "What Is OEE? Calculating It from Machine Data",
      description: "OEE is the product of availability, performance and quality. A worked example, the machine data it needs, common mistakes and how to get started.",
      coverLabel: "Animation: products leaving a machine move along a conveyor while a wall screen shows the OEE of the line.",
    },
    tr: {
      slug: "oee-nedir",
      title: "OEE nedir? Makine verisiyle doğru hesaplama ve sık yapılan hatalar",
      seoTitle: "OEE Nedir? Makine Verisiyle Doğru Hesaplama",
      description: "OEE; kullanılabilirlik, performans ve kalitenin çarpımıdır. Örnek hesap, gereken makine verileri, sık yapılan hatalar ve başlangıç adımları.",
      coverLabel: "Animasyon: makineden çıkan ürünler bantta ilerliyor, duvardaki ekranda hattın OEE değeri görünüyor.",
    },
  },
  {
    id: "segmentation",
    published: "2026-12-27",
    updated: "2026-12-27",
    cover: "zones",
    service: "cpu",
    en: {
      slug: "ot-network-segmentation",
      title: "How to segment an OT network: a practical path with the Purdue model and IEC 62443",
      seoTitle: "OT Network Segmentation: Purdue and IEC 62443",
      description: "How to divide a production network into zones: Purdue levels, IEC 62443 zones and conduits, seven practical steps and common mistakes in OT networks.",
      coverLabel: "Animation: the office and the production cells are linked to a buffer zone through controlled gates; an unwanted request stops at its gate.",
    },
    tr: {
      slug: "ot-ag-bolumlendirme",
      title: "OT ağı nasıl bölümlendirilir? Purdue modeli ve IEC 62443 ile pratik yol",
      seoTitle: "OT Ağ Bölümlendirme: Purdue ve IEC 62443",
      description: "Üretim ağı bölgelere nasıl ayrılır? Purdue seviyeleri, IEC 62443 bölge ve geçitleri, yedi adımlık yol ve OT ağlarında sık yapılan hatalar.",
      coverLabel: "Animasyon: ofis ve üretim hücreleri tampon bölgeye denetimli geçitlerle bağlı; istenmeyen istek geçitte duruyor.",
    },
  },
  {
    id: "maintenance",
    published: "2026-12-27",
    updated: "2026-12-27",
    cover: "health",
    service: "cloud-check",
    publication: "fault-detection-poincare-ensemble-2021",
    en: {
      slug: "predictive-maintenance-data",
      title: "Which data do you need to start with predictive maintenance?",
      seoTitle: "Which Data to Start Predictive Maintenance With",
      description: "Which data does predictive maintenance need? Vibration, temperature, current and maintenance records, seven steps to start, and when AI is useful.",
      coverLabel: "Animation: vibration data from sensors on a motor reaches a screen, where a rising trend raises an alert.",
    },
    tr: {
      slug: "kestirimci-bakim-veri",
      title: "Kestirimci bakıma hangi verilerle başlanır?",
      seoTitle: "Kestirimci Bakıma Hangi Verilerle Başlanır?",
      description: "Kestirimci bakım için hangi veriler gerekir? Titreşim, sıcaklık, akım ve bakım kayıtları, yedi adımlık başlangıç ve yapay zekanın gerektiği nokta.",
      coverLabel: "Animasyon: motorun üzerindeki sensörlerin titreşim verisi ekrana ulaşıyor, yükselen eğilim uyarı veriyor.",
    },
  },
  {
    id: "legacyPlc",
    published: "2026-12-27",
    updated: "2026-12-27",
    cover: "gateway",
    service: "cpu",
    publication: "unified-namespace-mqtt-opc-ua-2024",
    en: {
      slug: "data-from-legacy-plcs",
      title: "How to collect data from legacy PLCs: OPC UA and MQTT step by step",
      seoTitle: "Collecting Data from Legacy PLCs: OPC UA and MQTT",
      description: "An old PLC usually does not have to be replaced to collect its data. Choosing a method with OPC UA, MQTT and gateways, seven steps and security measures.",
      coverLabel: "Animation: raw data from old machines passes through a gateway and reaches a monitoring screen in a meaningful form.",
    },
    tr: {
      slug: "eski-plc-veri-toplama",
      title: "Eski PLC'lerden veri nasıl toplanır? OPC UA ve MQTT ile adım adım",
      seoTitle: "Eski PLC'lerden Veri Toplama: OPC UA ve MQTT",
      description: "Eski bir PLC'den veri toplamak için çoğu zaman PLC'yi değiştirmek gerekmez. OPC UA, MQTT ve ağ geçidiyle yöntem seçimi, yedi adım ve güvenlik önlemleri.",
      coverLabel: "Animasyon: eski makinelerin ham verileri ağ geçidinden geçip anlamlı biçimde izleme ekranına ulaşıyor.",
    },
  },
  {
    id: "uns",
    published: "2026-12-27",
    updated: "2026-12-27",
    cover: "hub",
    service: "cpu",
    publication: "unified-namespace-mqtt-opc-ua-2024",
    en: {
      slug: "unified-namespace-explained",
      title: "What is a Unified Namespace, and how does it differ from classic SCADA/MES integration?",
      seoTitle: "What Is a Unified Namespace? UNS vs Classic Integration",
      description: "A Unified Namespace (UNS) brings the current data of a plant together in one center. How it differs from classic SCADA/MES integration, and first steps.",
      coverLabel: "Animation: machines send their data to a single center, and all systems take the same data from there.",
    },
    tr: {
      slug: "unified-namespace-nedir",
      title: "Unified Namespace nedir? Klasik SCADA/MES entegrasyonundan farkı",
      seoTitle: "Unified Namespace Nedir? Klasik Entegrasyondan Farkı",
      description: "Unified Namespace (UNS), tesisin güncel verilerini ortak bir adlandırmayla tek merkezde toplar. Klasik SCADA/MES entegrasyonundan farkı ve ilk adımlar.",
      coverLabel: "Animasyon: makineler verilerini tek bir merkeze gönderiyor, tüm sistemler aynı veriyi oradan alıyor.",
    },
  },
];

export function articlePath(article: Article, lang: Lang) {
  return `${articleList[lang].path}/${article[lang].slug}`;
}

/** The article at an address, and the language of that address */
export function articleAt(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  for (const article of articles) {
    for (const lang of ["en", "tr"] as const) if (articlePath(article, lang) === path) return { article, lang };
  }
  return null;
}

/** The language of the list of articles at an address; null for any other address */
export function articleListAt(pathname: string): Lang | null {
  const path = pathname.replace(/\/$/, "");
  return path === articleList.en.path ? "en" : path === articleList.tr.path ? "tr" : null;
}
