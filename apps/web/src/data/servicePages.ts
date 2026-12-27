import type { ServiceSceneName } from "../scenes/text.ts";

type Language = "en" | "tr";

// One page per service (/services/<slug>, /tr/hizmetler/<slug>). The heading, description and result come
// from `services` in content.{en,tr}.ts; the texts here were approved by the owner. Projects use only facts
// from the resume and the site, told as STAR+X; `metric` is continued by the fourth step.
export type ServicePageText = {
  slug: string;
  /** Title for search engines, without the name */
  seoTitle: string;
  intro: string;
  signs: readonly string[];
  steps: readonly string[];
  metric: string;
  project: readonly [string, string, string, string, string];
  questions: readonly { question: string; answer: string }[];
};

export type ServicePage = { icon: ServiceSceneName; publication?: string } & Record<Language, ServicePageText>;

export const servicePages: readonly ServicePage[] = [
  {
    icon: "cpu",
    publication: "unified-namespace-mqtt-opc-ua-2024",
    en: {
      slug: "ot-digitalization-unified-namespace",
      seoTitle: "OT Digitalization & Unified Namespace Service",
      intro: "Machines, SCADA, MES and ERP come together in one secure data infrastructure. Every department works with the same verified data.",
      signs: ["The same value looks different in different systems", "Every new connection requires an integration project of its own", "Machine data is collected by hand"],
      steps: [
        "The existing machines, protocols and network structure are reviewed.",
        "Machines are connected over OPC UA and MQTT.",
        "Data is published to the Unified Namespace under a common naming structure.",
        "The network is segmented in line with the ISA-95/Purdue model and IEC 62443.",
      ],
      metric: "14%",
      project: [
        "Shop-floor workflows were run entirely by hand.",
        "To trace every battery from raw material to shipment.",
        "SAP, MES and field equipment were brought together in a Unified Namespace architecture.",
        "higher data reliability was achieved, and the response time to customer data requests improved by 90%.",
        "The infrastructure has grown to more than 300 data channels and database connections.",
      ],
      questions: [
        { question: "Does the existing SCADA or MES have to be replaced?", answer: "No. A Unified Namespace does not replace these systems; it organizes the exchange of data between them." },
        { question: "Is the whole plant connected at once?", answer: "No. The work starts with a single line and moves on to the others once the result has been verified." },
      ],
    },
    tr: {
      slug: "ot-dijitallesme-unified-namespace",
      seoTitle: "OT Dijitalleşmesi ve Unified Namespace Hizmeti",
      intro: "Makineler, SCADA, MES ve ERP tek ve güvenli bir veri altyapısında birleştirilir. Her departman aynı ve doğrulanmış veriyle çalışır.",
      signs: ["Aynı değer farklı sistemlerde farklı görünüyorsa", "Her yeni bağlantı ayrı bir entegrasyon projesi gerektiriyorsa", "Makine verileri elle toplanıyorsa"],
      steps: [
        "Mevcut makineler, protokoller ve ağ yapısı incelenir.",
        "Makineler OPC UA ve MQTT ile bağlanır.",
        "Veriler ortak bir adlandırma yapısıyla Unified Namespace'e aktarılır.",
        "Ağ, ISA-95/Purdue modeli ve IEC 62443 ile uyumlu biçimde bölümlendirilir.",
      ],
      metric: "%14",
      project: [
        "Saha iş akışları tamamen manuel yürütülüyordu.",
        "Her akünün ham maddeden sevkiyata kadar izlenmesi.",
        "SAP, MES ve saha ekipmanları Unified Namespace mimarisinde birleştirildi.",
        "daha yüksek veri güvenilirliği sağlandı, müşterilerin veri isteklerine yanıt süresi %90 iyileşti.",
        "Altyapı 300'den fazla veri kanalı ve veritabanı bağlantısına ulaştı.",
      ],
      questions: [
        { question: "Mevcut SCADA veya MES değiştirilmeli mi?", answer: "Hayır. Unified Namespace bu sistemlerin yerini almaz, aralarındaki veri alışverişini düzenler." },
        { question: "Tüm tesis aynı anda mı bağlanır?", answer: "Hayır. Tek bir hatla başlanır, sonuç doğrulandıktan sonra diğer hatlara geçilir." },
      ],
    },
  },
  {
    icon: "cloud-check",
    en: {
      slug: "applied-ai-automation",
      seoTitle: "Applied AI & GenAI Automation for Manufacturing",
      intro: "AI agents take over repetitive reporting and follow-up work. Models give early notice of failures and quality deviations, and the final decision stays with the process owner.",
      signs: ["Even a simple question requires a report", "Teams spend their time copying and combining data", "Failures are noticed only after the machine has stopped"],
      steps: [
        "The processes worth automating are identified and prioritized.",
        "Agents and knowledge systems that answer from company data are set up.",
        "Predictive-maintenance and quality models are developed.",
        "Teams are trained to build their own agents.",
      ],
      metric: "",
      project: [
        "Even simple data requests required a report to be prepared.",
        "To give departments direct access to information.",
        "Agents and knowledge systems that answer questions from company data were developed.",
        "Reporting cycles that took days were cut down to seconds.",
        "Through the AI Ambassador program, departments build their own agents.",
      ],
      questions: [
        { question: "Does AI make decisions on its own?", answer: "No. The system presents its suggestion together with the reasoning, and the process owner decides." },
        { question: "Is a large amount of data needed to begin?", answer: "That depends on the purpose. Querying documents and reports can begin with existing records, while predictive maintenance requires historical sensor data." },
      ],
    },
    tr: {
      slug: "yapay-zeka-otomasyonu",
      seoTitle: "Üretimde Yapay Zeka ve GenAI Otomasyonu Hizmeti",
      intro: "Tekrarlayan raporlama ve takip işlerini yapay zeka ajanları üstlenir. Modeller arıza ve kalite sapmalarını erkenden bildirir, nihai karar süreç sorumlusunda kalır.",
      signs: ["Basit bir soru için bile rapor hazırlanıyorsa", "Ekipler zamanını veri kopyalamaya ve birleştirmeye ayırıyorsa", "Arızalar ancak makine durduktan sonra fark ediliyorsa"],
      steps: [
        "Otomasyona uygun süreçler belirlenir ve önceliklendirilir.",
        "Şirket verisine dayanarak yanıt veren ajanlar ve bilgi sistemleri kurulur.",
        "Kestirimci bakım ve kalite modelleri geliştirilir.",
        "Ekipler, kendi ajanlarını oluşturabilecek şekilde eğitilir.",
      ],
      metric: "",
      project: [
        "Basit veri talepleri dahi rapor hazırlanmasını gerektiriyordu.",
        "Departmanların bilgiye doğrudan erişmesi.",
        "Soruları şirket verisine dayanarak yanıtlayan ajanlar ve bilgi sistemleri geliştirildi.",
        "Günler süren raporlama döngüleri saniyelere indi.",
        "AI Elçileri programıyla departmanlar kendi ajanlarını oluşturuyor.",
      ],
      questions: [
        { question: "Yapay zeka kararları kendi başına mı verir?", answer: "Hayır. Sistem önerisini gerekçesiyle sunar, kararı süreç sorumlusu verir." },
        { question: "Başlamak için çok fazla veri gerekir mi?", answer: "Bu, kullanım amacına bağlıdır. Belge ve rapor sorgulama mevcut kayıtlarla başlayabilir, kestirimci bakım için geçmiş sensör verisi gerekir." },
      ],
    },
  },
  {
    icon: "server",
    en: {
      slug: "computer-vision-workplace-safety",
      seoTitle: "Computer Vision for Workplace Safety in Manufacturing",
      intro: "Cameras detect people and vehicles in hazardous areas in real time. The robot stops automatically, and drivers and pedestrians are warned at blind spots.",
      signs: ["Personnel can enter the work area of robots", "Forklifts and pedestrians share the same routes", "Risks are recorded only after an incident"],
      steps: [
        "The risks of the area are analyzed together with the safety team.",
        "The camera placement is determined.",
        "The detection model is adapted to the conditions of the plant.",
        "The system is connected to the robot and the warning equipment and tested on site.",
      ],
      metric: "4",
      project: [
        "Personnel entering the robot area and forklift traffic at blind spots created a risk of accidents.",
        "To detect the hazard before an accident occurs.",
        "Two models were deployed: one stops the robot, the other warns at blind spots with light projections.",
        "consecutive years without workplace accidents in the areas where the systems were deployed.",
        "The areas are monitored continuously and in real time.",
      ],
      questions: [
        { question: "Does it replace the existing safety equipment?", answer: "No. It complements equipment such as barriers, light curtains and emergency stops." },
        { question: "Are employees identified?", answer: "Detection requires no identity information; the system only determines whether there is a person or a vehicle in the area. The storage of images is arranged according to the data protection rules that apply to the plant, such as KVKK in Türkiye." },
      ],
    },
    tr: {
      slug: "is-guvenligi-bilgisayarli-goru",
      seoTitle: "İş Güvenliği için Bilgisayarlı Görü Hizmeti",
      intro: "Kameralar tehlikeli alandaki kişileri ve araçları gerçek zamanlı algılar. Robot otomatik olarak durur, kör noktalarda sürücüler ve yayalar uyarılır.",
      signs: ["Robotların çalışma alanına personel girebiliyorsa", "Forkliftler ve yayalar aynı yolları kullanıyorsa", "Riskler ancak bir olaydan sonra kayda geçiyorsa"],
      steps: [
        "Alanın riskleri iş güvenliği ekibiyle birlikte analiz edilir.",
        "Kamera yerleşimi belirlenir.",
        "Algılama modeli tesisin koşullarına uyarlanır.",
        "Sistem robota ve uyarı donanımına bağlanır, sahada test edilir.",
      ],
      metric: "4",
      project: [
        "Robot alanına personel girişi ve kör noktalardaki forklift trafiği kaza riski oluşturuyordu.",
        "Tehlikenin kaza oluşmadan algılanması.",
        "Robotu durduran ve kör noktalarda ışık projeksiyonuyla uyaran iki model devreye alındı.",
        "yıl boyunca, sistemlerin uygulandığı alanlarda sıfır iş kazası sağlandı.",
        "Alanlar sürekli ve gerçek zamanlı olarak izleniyor.",
      ],
      questions: [
        { question: "Mevcut güvenlik donanımlarının yerini alır mı?", answer: "Hayır. Bariyer, ışık perdesi ve acil durdurma gibi donanımları tamamlar." },
        { question: "Çalışanların kimliği belirlenir mi?", answer: "Algılama için kimlik bilgisi gerekmez; sistem yalnızca alanda bir kişi veya araç olup olmadığını belirler. Görüntülerin saklanması tesisin KVKK kurallarına göre düzenlenir." },
      ],
    },
  },
  {
    icon: "book",
    publication: "energy-forecasting-battery-production-2026",
    en: {
      slug: "energy-analytics",
      seoTitle: "Energy & Sustainability Analytics for Manufacturing",
      intro: "Electricity, water and natural-gas consumption is monitored per machine and per product. Leaks and deviations are found before the monthly bill arrives.",
      signs: ["Consumption is known only from the total bill", "Meters are read by hand", "Data is needed for ISO 50001 or a carbon footprint study"],
      steps: [
        "Meters are converted to remote reading.",
        "Consumption is combined with production data.",
        "Energy and carbon footprint dashboards are prepared.",
        "Models for leak detection and consumption forecasting are added.",
      ],
      metric: "200+",
      project: [
        "Meters could not be read remotely, and consumption could not be monitored per machine.",
        "To monitor consumption per machine and per unit produced, and to prepare for ISO 50001.",
        "The underlying database was set up and an energy dashboard integrated with SAP was developed.",
        "meters are read remotely, and the plant was prepared for ISO 50001 certification.",
        "A compressed-air leak algorithm and forecasting models with an R² of up to 0.944 were added.",
      ],
      questions: [
        { question: "Do all meters have to be replaced?", answer: "Not always. Meters with a communication output can be connected directly; for the others, additional hardware or a replacement is considered." },
        { question: "Does this service include the ISO 50001 certificate?", answer: "The certificate is issued by an accredited body. This service prepares the measurement and monitoring infrastructure it requires." },
      ],
    },
    tr: {
      slug: "enerji-analitigi",
      seoTitle: "Enerji ve Sürdürülebilirlik Analitiği Hizmeti",
      intro: "Elektrik, su ve doğal gaz tüketimi makine ve ürün bazında izlenir. Kaçaklar ve sapmalar ay sonu faturasından önce tespit edilir.",
      signs: ["Tüketim yalnızca toplam fatura üzerinden biliniyorsa", "Sayaçlar elle okunuyorsa", "ISO 50001 veya karbon ayak izi çalışması için veri gerekiyorsa"],
      steps: [
        "Sayaçlar uzaktan okunur hale getirilir.",
        "Tüketim, üretim verileriyle birleştirilir.",
        "Enerji ve karbon ayak izi panoları hazırlanır.",
        "Kaçak tespiti ve tüketim tahmini modelleri eklenir.",
      ],
      metric: "200+",
      project: [
        "Sayaçlar uzaktan okunamıyor, tüketim makine bazında izlenemiyordu.",
        "Makine ve birim ürün bazında izleme, ISO 50001 hazırlığı.",
        "Altyapı veritabanı kuruldu, SAP ile entegre bir enerji panosu geliştirildi.",
        "sayaç uzaktan okunuyor, tesis ISO 50001 sertifikasyonuna hazırlandı.",
        "Hava kaçağı algoritması ve R² değeri 0,944'e ulaşan tahmin modelleri eklendi.",
      ],
      questions: [
        { question: "Tüm sayaçların değişmesi gerekir mi?", answer: "Her zaman değil. Haberleşme çıkışı olan sayaçlar doğrudan bağlanabilir, diğerleri için ek donanım veya değişim değerlendirilir." },
        { question: "ISO 50001 belgesi bu hizmetle mi alınır?", answer: "Belgeyi yetkili kuruluş verir. Bu hizmet, gereken ölçüm ve izleme altyapısını hazırlar." },
      ],
    },
  },
  {
    icon: "code",
    en: {
      slug: "custom-software-cloud",
      seoTitle: "Custom Software & Cloud for Manufacturing",
      intro: "Web applications are developed around the plant's own processes and connected to its existing systems.",
      signs: ["Processes are run on spreadsheets kept by hand", "Off-the-shelf software does not fit the process or offers more than it needs", "The same information is entered into more than one system"],
      steps: [
        "The need is defined together with the team that will use the application.",
        "The interface is first presented as a draft.",
        "Dashboards, workflows and integrations are developed.",
        "The application is released on site or in the cloud.",
      ],
      metric: "57%",
      project: [
        "Outsourcing the factory platform involved a high cost.",
        "To develop a platform in-house that fits the processes of the plant.",
        "Production, finance, AI and workplace safety modules were brought together on one platform.",
        "lower cost was achieved compared with outsourcing.",
        "New modules are added on the same data infrastructure.",
      ],
      questions: [
        { question: "Can the application stay inside the company network?", answer: "Yes. The application can run on servers in the plant or in the cloud." },
        { question: "Can it be connected to SAP and MES?", answer: "Yes. The method depends on the interfaces the system offers." },
      ],
    },
    tr: {
      slug: "ozel-yazilim-bulut",
      seoTitle: "Üretim Tesisleri için Özel Yazılım ve Bulut Hizmeti",
      intro: "Tesisin kendi süreçlerine göre web uygulamaları geliştirilir ve mevcut sistemlere bağlanır.",
      signs: ["Süreçler elle tutulan tablolarla yürütülüyorsa", "Hazır yazılım süreci karşılamıyor veya gereğinden fazlasını sunuyorsa", "Aynı bilgi birden fazla sisteme giriliyorsa"],
      steps: [
        "İhtiyaç, uygulamayı kullanacak ekiple birlikte belirlenir.",
        "Arayüz önce taslak olarak sunulur.",
        "Panolar, iş akışları ve entegrasyonlar geliştirilir.",
        "Uygulama tesiste veya bulutta yayına alınır.",
      ],
      metric: "%57",
      project: [
        "Fabrika platformu için dış kaynak kullanımı yüksek maliyet oluşturuyordu.",
        "Tesisin süreçlerine uygun bir platformun şirket içinde geliştirilmesi.",
        "Üretim, finans, yapay zeka ve iş güvenliği modülleri tek platformda toplandı.",
        "maliyet azaltımı sağlandı (dış kaynak kullanımına göre).",
        "Yeni modüller aynı veri altyapısına ekleniyor.",
      ],
      questions: [
        { question: "Uygulama şirket ağında kalabilir mi?", answer: "Evet. Uygulama tesisteki sunucularda veya bulutta çalışabilir." },
        { question: "SAP ve MES ile bağlantı kurulabilir mi?", answer: "Evet. Yöntem, sistemin sunduğu arayüzlere göre belirlenir." },
      ],
    },
  },
];

const FOLDERS: Record<Language, string> = { en: "/services", tr: "/tr/hizmetler" };

export function servicePath(page: ServicePage, lang: Language) {
  return `${FOLDERS[lang]}/${page[lang].slug}`;
}

/** The service page at an address, and the language of that address */
export function serviceAt(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  for (const page of servicePages) {
    for (const lang of ["en", "tr"] as const) if (servicePath(page, lang) === path) return { page, lang };
  }
  return null;
}
