import type { ModuleId } from "../scenes/platform/text.ts";
import type { ServiceSceneName } from "../scenes/text.ts";

type Language = "en" | "tr";

// Pages of single modules of the platform: the four featured ones and dust monitoring (/projects/<slug>, /tr/projeler/<slug>): how it works, while the
// service pages say what is offered. Texts were approved by the owner. No network, product, vendor or person names.
// The health score of the maintenance page comes ready-made from the measuring system, and vision safety is the
// work of a team: never claim otherwise. Dust sensors measure PM10, not lead, and the lower blood lead levels are
// something the monitoring contributed to, together with hygiene and protective equipment. `metric` is continued by the fourth step of the project.
export type ProjectPageText = {
  slug: string;
  /** Title for search engines, without the name */
  seoTitle: string;
  intro: string;
  role: string;
  metric: string;
  project: readonly [string, string, string, string, string];
  steps: readonly string[];
  decisions: readonly { title: string; text: string }[];
  questions: readonly { question: string; answer: string }[];
};

export type ProjectPage = { id: ModuleId; service: ServiceSceneName } & Record<Language, ProjectPageText>;

export const projectPages: readonly ProjectPage[] = [
  {
    id: "maintenance",
    service: "cloud-check",
    en: {
      slug: "predictive-maintenance",
      seoTitle: "Predictive Maintenance with Vibration Health Scores",
      intro: "The vibration of machines is monitored continuously, and a health score is shown for every measuring point. Maintenance is planned before a breakdown occurs.",
      role: "Connection of the data, design and development of the platform screen",
      metric: "",
      project: [
        "Wear was often detected only after the machine had stopped.",
        "To identify worn parts before the line stops.",
        "The health scores of the measuring system were brought into the platform and shown on a machine map.",
        "Worn parts are detected before the line stops.",
        "The scores are monitored on a screen that the maintenance team can open at any time.",
      ],
      steps: [
        "Sensors measure vibration at points such as motors and shafts.",
        "The measuring system calculates a health score for every point.",
        "The scores are transferred to the platform over OPC UA.",
        "On the machine map, colors separate normal, warning and critical points.",
      ],
      decisions: [
        { title: "Status at a glance", text: "Instead of a raw vibration chart, a score that everyone can read is shown." },
        { title: "Monitoring per point", text: "Not only the machine but also the part with the problem is visible." },
      ],
      questions: [
        { question: "Is the machine stopped when the score falls?", answer: "No. The score is a warning; the maintenance team decides when to intervene." },
        { question: "Is it suitable for every machine?", answer: "It is most useful for rotating equipment such as motors, pumps and fans." },
      ],
    },
    tr: {
      slug: "kestirimci-bakim",
      seoTitle: "Titreşim Sağlık Skoruyla Kestirimci Bakım",
      intro: "Makinelerin titreşimi sürekli izlenir ve her ölçüm noktası için bir sağlık skoru gösterilir. Bakım, arıza oluşmadan planlanır.",
      role: "Veri bağlantısı, platform ekranının tasarımı ve geliştirilmesi",
      metric: "",
      project: [
        "Aşınma çoğunlukla makine durduktan sonra tespit ediliyordu.",
        "Aşınan parçaların hat durmadan belirlenmesi.",
        "Ölçüm sisteminin sağlık skorları platforma aktarıldı ve makine haritasında gösterildi.",
        "Aşınan parçalar hat durmadan tespit ediliyor.",
        "Skorlar, bakım ekibinin her an erişebildiği bir ekranda izleniyor.",
      ],
      steps: [
        "Sensörler motor ve mil gibi noktalarda titreşimi ölçer.",
        "Ölçüm sistemi her nokta için bir sağlık skoru hesaplar.",
        "Skorlar OPC UA üzerinden platforma aktarılır.",
        "Makine haritasında normal, uyarı ve kritik noktalar renklerle ayrılır.",
      ],
      decisions: [
        { title: "Tek bakışta durum", text: "Ham titreşim grafiği yerine herkesin okuyabileceği bir skor gösterilir." },
        { title: "Nokta bazında izleme", text: "Yalnızca makine değil, sorunlu parça da görülür." },
      ],
      questions: [
        { question: "Skor düştüğünde makine durdurulur mu?", answer: "Hayır. Skor bir uyarıdır, müdahale zamanına bakım ekibi karar verir." },
        { question: "Her makine için uygun mudur?", answer: "En çok motor, pompa ve fan gibi dönen ekipmanlarda yarar sağlar." },
      ],
    },
  },
  {
    id: "savings",
    service: "code",
    en: {
      slug: "cost-savings",
      seoTitle: "Cost Savings Dashboard with a Weekly AI Summary",
      intro: "The targets of savings projects, the savings delivered and the decisions pending are monitored on a single dashboard.",
      role: "The entire design and development",
      metric: "",
      project: [
        "The savings actually delivered could not be monitored in one place.",
        "To calculate and monitor all projects by the same rules.",
        "Savings were brought together in one dashboard, and writing the weekly summary was assigned to AI.",
        "The quarterly project review was reduced from an estimated 55 hours to about 2 hours and 15 minutes.",
        "Every week, managers see an up-to-date summary and the items awaiting a decision.",
      ],
      steps: [
        "Project teams enter targets, dates and savings.",
        "The platform spreads the savings over the months and separates delivered from expected amounts.",
        "Delayed and high-priority projects are identified.",
        "AI writes the weekly summary for managers.",
      ],
      decisions: [
        { title: "AI does not calculate", text: "The platform calculates every amount by fixed rules; AI only interprets the finished results." },
        { title: "Data sharing is limited", text: "AI receives summary values, not the raw project list." },
      ],
      questions: [
        { question: "Can AI write a wrong figure?", answer: "The figures come ready-made from the platform, so the risk is low. The summary can be compared with the values on the dashboard." },
        { question: "Can existing Excel lists be used?", answer: "Yes. Projects can be imported from and exported to Excel." },
      ],
    },
    tr: {
      slug: "maliyet-azaltma",
      seoTitle: "Yapay Zeka Özetli Maliyet Azaltma Panosu",
      intro: "Tasarruf projelerinin hedefi, gerçekleşen kazancı ve bekleyen kararları tek panoda izlenir.",
      role: "Tasarım ve geliştirmenin tamamı",
      metric: "",
      project: [
        "Gerçekleşen kazanç tek bir yerden izlenemiyordu.",
        "Tüm projelerin aynı kurallarla hesaplanması ve izlenmesi.",
        "Kazançlar tek panoda toplandı, haftalık özetin yazımı yapay zekaya devredildi.",
        "Üç aylık proje takibi tahmini 55 saatten yaklaşık 2 saat 15 dakikaya indi.",
        "Yöneticiler her hafta güncel özeti ve karar bekleyen konuları görüyor.",
      ],
      steps: [
        "Proje ekipleri hedef, tarih ve kazanç bilgilerini girer.",
        "Platform kazancı aylara dağıtır, gerçekleşen ile beklenen tutarı ayırır.",
        "Geciken ve öncelikli projeler belirlenir.",
        "Yapay zeka haftalık yönetici özetini yazar.",
      ],
      decisions: [
        { title: "Hesabı yapay zeka yapmaz", text: "Tüm tutarları platform sabit kurallarla hesaplar, yapay zeka yalnızca hazır sonuçları yorumlar." },
        { title: "Veri paylaşımı sınırlıdır", text: "Yapay zekaya ham proje listesi değil, özet değerler gönderilir." },
      ],
      questions: [
        { question: "Yapay zeka yanlış rakam yazabilir mi?", answer: "Rakamlar platformdan hazır gelir, bu nedenle risk düşüktür. Özet, panodaki değerlerle karşılaştırılabilir." },
        { question: "Mevcut Excel listeleri kullanılabilir mi?", answer: "Evet. Projeler Excel'den içe ve dışa aktarılabilir." },
      ],
    },
  },
  {
    id: "agents",
    service: "cloud-check",
    en: {
      slug: "ai-agents",
      seoTitle: "AI Agents That Answer from Company Data",
      intro: "Employees ask their questions in everyday language, and agents answer them based on company data.",
      role: "Design and development of the assistant and the catalog",
      metric: "",
      project: [
        "Even simple data requests required a report to be prepared.",
        "To give departments access to information without waiting for a report.",
        "An assistant and a catalog of the departments' agents were added to the platform.",
        "Reporting cycles that took days were cut down to seconds.",
        "Through the AI Ambassador program, departments develop their own agents.",
      ],
      steps: [
        "The employee finds the right agent in the catalog.",
        "The question is asked in everyday language.",
        "The agent prepares the answer from the company data it is connected to.",
        "Ideas for new agents are submitted on the same page.",
      ],
      decisions: [
        { title: "One catalog", text: "Agents are presented in one place, with their purpose and sample questions." },
        { title: "Controlled release", text: "Agents start as a draft or a pilot, and a single team is authorized to publish them." },
        { title: "Usage tracking", text: "Usage data shows which agents are useful." },
      ],
      questions: [
        { question: "Are programming skills needed to develop an agent?", answer: "For most agents, no. With training and support, departments can build their own." },
        { question: "Can everyone access all data?", answer: "No. Access is defined per agent." },
      ],
    },
    tr: {
      slug: "yapay-zeka-ajanlari",
      seoTitle: "Şirket Verisiyle Yanıt Veren Yapay Zeka Ajanları",
      intro: "Çalışanlar sorularını günlük dille sorar, ajanlar şirket verisine dayanarak yanıtlar.",
      role: "Asistanın ve kataloğun tasarımı ve geliştirilmesi",
      metric: "",
      project: [
        "Basit veri talepleri dahi rapor hazırlanmasını gerektiriyordu.",
        "Departmanların bilgiye rapor beklemeden erişmesi.",
        "Platforma bir asistan ve departman ajanlarının bulunduğu bir katalog eklendi.",
        "Günler süren raporlama döngüleri saniyelere indi.",
        "AI Elçileri programıyla departmanlar kendi ajanlarını geliştiriyor.",
      ],
      steps: [
        "Çalışan, katalogdan ihtiyacına uygun ajanı bulur.",
        "Sorusunu günlük dille sorar.",
        "Ajan, bağlı olduğu şirket verisinden yanıtı hazırlar.",
        "Yeni ajan fikirleri aynı sayfadan iletilir.",
      ],
      decisions: [
        { title: "Tek katalog", text: "Ajanlar tek yerde, kullanım amacı ve örnek sorularıyla sunulur." },
        { title: "Kontrollü yayın", text: "Ajanlar önce taslak veya pilot olarak hazırlanır, yayımlama yetkisi tek ekiptedir." },
        { title: "Kullanım takibi", text: "Hangi ajanın yarar sağladığı kullanım verisiyle izlenir." },
      ],
      questions: [
        { question: "Ajan geliştirmek için yazılım bilmek gerekir mi?", answer: "Çoğu ajan için hayır. Departmanlar eğitim ve destekle kendi ajanlarını kurabilir." },
        { question: "Herkes her veriye erişebilir mi?", answer: "Hayır. Erişim, ajan bazında tanımlanır." },
      ],
    },
  },
  {
    id: "vision",
    service: "server",
    en: {
      slug: "camera-based-safety",
      seoTitle: "Camera-Based Robot Safety with Computer Vision",
      intro: "The work area of the robot is monitored by camera. When a person enters it, the robot stops automatically.",
      role: "Teamwork",
      metric: "4",
      project: [
        "Personnel entering the robot area created a risk of accidents.",
        "To detect the person before contact occurs.",
        "As a team, a system that detects people and stops the robot was deployed.",
        "consecutive years without workplace accidents in the areas where it was deployed.",
        "Entries and exits are monitored on a timeline in the platform.",
      ],
      steps: [
        "The camera monitors the surroundings of the robot continuously.",
        "A YOLO-based model detects the people in the picture.",
        "When someone enters the defined area, a stop signal is sent to the robot.",
        "The event is added to the timeline in the platform.",
      ],
      decisions: [
        { title: "Processing on site", text: "The picture is processed on a device inside the plant, without being sent to the cloud." },
        { title: "Authorized access", text: "Only authorized personnel can open the camera pages." },
      ],
      questions: [
        { question: "Does the system work if the internet connection is lost?", answer: "Yes. Detection takes place inside the plant, so no internet connection is needed." },
        { question: "Does it replace safety barriers?", answer: "No. It complements the existing safety equipment." },
      ],
    },
    tr: {
      slug: "kamerayla-is-guvenligi",
      seoTitle: "Kamerayla Robot Alanı Güvenliği",
      intro: "Robotun çalışma alanı kamerayla izlenir. Bir kişi alana girdiğinde robot otomatik olarak durur.",
      role: "Ekip çalışması",
      metric: "4",
      project: [
        "Personelin robot alanına girişi kaza riski oluşturuyordu.",
        "Kişinin temas oluşmadan algılanması.",
        "Kişi algılayan ve robotu durduran bir sistem ekip olarak devreye alındı.",
        "yıl boyunca, uygulandığı alanlarda sıfır iş kazası sağlandı.",
        "Giriş ve çıkışlar platformda zaman çizelgesiyle izleniyor.",
      ],
      steps: [
        "Kamera, robotun çevresini sürekli izler.",
        "YOLO tabanlı model, görüntüdeki kişileri algılar.",
        "Tanımlı alana giriş olduğunda robota durma sinyali gönderilir.",
        "Olay, platformdaki zaman çizelgesine eklenir.",
      ],
      decisions: [
        { title: "Sahada işleme", text: "Görüntü buluta gönderilmeden tesis içindeki cihazda işlenir." },
        { title: "Yetkili erişim", text: "Kamera sayfalarını yalnızca yetkilendirilen kişiler açabilir." },
      ],
      questions: [
        { question: "İnternet kesilirse sistem çalışır mı?", answer: "Evet. Algılama tesis içinde yapıldığı için internet bağlantısı gerekmez." },
        { question: "Güvenlik bariyerlerinin yerini alır mı?", answer: "Hayır. Mevcut güvenlik donanımlarını tamamlar." },
      ],
    },
  },
  {
    id: "particles",
    service: "cpu",
    en: {
      slug: "dust-monitoring",
      seoTitle: "Real-Time Dust Monitoring in Production Areas",
      intro: "Fine dust in production areas is measured continuously and shown on a live heat map. When a limit is exceeded, the responsible team is alerted.",
      role: "Installation of the sensors as a team; design and development of the data connection, the map and the alarms",
      metric: "58.62%",
      project: [
        "In areas with high exposure to lead dust, the level of fine dust in the air could not be detected by eye.",
        "To monitor the dust level continuously and take action as soon as it rises.",
        "The data of the air sensors was brought into the platform, and a live heat map and alarms were developed.",
        "lower blood lead levels among workers: the monitoring contributed to this reduction.",
        "Measurements and alarms are recorded, and 24-hour averages are monitored regularly.",
      ],
      steps: [
        "Air sensors measure the level of fine dust (PM10) in the production areas.",
        "The platform reads and records the measurements about once a minute.",
        "The values are shown as a heat map on the plan of the plant.",
        "When a limit is exceeded, the workplace safety team is notified.",
      ],
      decisions: [
        { title: "Shown on a map", text: "The area where dust is rising is visible without looking at a table." },
        { title: "Limits per plant", text: "The alarm levels of each plant are defined according to its own conditions." },
        { title: "Graded alerts", text: "Alarms are separated by severity, which makes the priority clear." },
      ],
      questions: [
        { question: "Does the system measure lead?", answer: "No. The sensors measure the amount of fine dust in the air, not its composition. Lead exposure is followed separately through occupational health measurements." },
        { question: "Is the reduction due to this system alone?", answer: "No. Hygiene and personal protective equipment measures were also taken, and they are followed in a separate module. Dust monitoring supports this work." },
      ],
    },
    tr: {
      slug: "toz-izleme",
      seoTitle: "Üretim Alanlarında Gerçek Zamanlı Toz İzleme",
      intro: "Üretim alanlarındaki ince toz sürekli ölçülür ve canlı bir ısı haritasında gösterilir. Limit aşıldığında sorumlu ekip uyarılır.",
      role: "Ekip olarak sensörlerin kurulumu; veri bağlantısının, haritanın ve alarmların tasarımı ve geliştirilmesi",
      metric: "%58,62",
      project: [
        "Kurşun tozu maruziyetinin yüksek olduğu alanlarda, havadaki ince toz seviyesi gözle tespit edilemiyordu.",
        "Toz seviyesinin sürekli izlenmesi ve yükseldiği anda önlem alınması.",
        "Hava sensörlerinin verisi platforma aktarıldı, canlı ısı haritası ve alarmlar geliştirildi.",
        "azalma: çalışanların kandaki kurşun seviyesinin düşürülmesine katkı sağlandı.",
        "Ölçümler ve alarmlar kaydediliyor, 24 saatlik ortalamalar düzenli olarak izleniyor.",
      ],
      steps: [
        "Hava sensörleri üretim alanlarında ince toz (PM10) seviyesini ölçer.",
        "Platform ölçümleri yaklaşık dakikada bir okur ve kaydeder.",
        "Değerler, fabrika planı üzerinde ısı haritası olarak gösterilir.",
        "Limit aşıldığında iş güvenliği ekibine bildirim gider.",
      ],
      decisions: [
        { title: "Harita üzerinde gösterim", text: "Tozun hangi alanda yükseldiği, tabloya bakmadan görülür." },
        { title: "Tesise göre eşik", text: "Her fabrikanın alarm seviyeleri kendi koşullarına göre tanımlanır." },
        { title: "Kademeli uyarı", text: "Alarmlar önem derecesine göre ayrılır, böylece öncelik netleşir." },
      ],
      questions: [
        { question: "Sistem kurşunu mu ölçer?", answer: "Hayır. Sensörler havadaki ince toz miktarını ölçer, tozun içeriğini belirlemez. Kurşun maruziyeti ayrıca iş sağlığı ölçümleriyle takip edilir." },
        { question: "Azalma yalnızca bu sistemden mi kaynaklanıyor?", answer: "Hayır. Hijyen ve kişisel koruyucu donanım önlemleri de alındı, bunlar ayrı bir modülde takip ediliyor. Toz izleme bu çalışmaları destekler." },
      ],
    },
  },
];

const FOLDERS: Record<Language, string> = { en: "/projects", tr: "/tr/projeler" };

export function projectPath(page: ProjectPage, lang: Language) {
  return `${FOLDERS[lang]}/${page[lang].slug}`;
}

/** The project page at an address, and the language of that address */
export function projectAt(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  for (const page of projectPages) {
    for (const lang of ["en", "tr"] as const) if (projectPath(page, lang) === path) return { page, lang };
  }
  return null;
}
