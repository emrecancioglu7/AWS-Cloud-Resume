export const profile = {
  name: "Emre Çancıoğlu",
  // Typed after "Ben bir", so each one ends in the first person
  roles: ["Dijitalleşme ve Yapay Zeka Ekip Lideriyim.", "Endüstriyel Otomasyon Uzmanıyım.", "Yazılım Geliştiriciyim."],
  title: "Dijitalleşme ve Yapay Zeka Ekip Lideri | Endüstriyel Otomasyon.",
  shortBio:
    "Endüstriyel üretim sahasında dijital dönüşüm ve uygulamalı yapay zeka girişimlerine liderlik eden, 9 yılı aşkın deneyime sahip sonuç odaklı bir Dijitalleşme ve Yapay Zeka Ekip Lideriyim; şu anda 3 üretim tesisinde OT dijitalleşmesi ve yapay zeka stratejisini yürütüyorum.",
  longBio:
    "2 kişilik bir mühendislik ekibini yönetiyor, 10'dan fazla fonksiyon/departmanla koordinasyon sağlıyor ve şirket çapındaki AI Elçileri programına liderlik ediyorum. Kestirimci bakım, bilgisayarlı görü tabanlı güvenlik sistemleri (uygulandığı alanlarda 4 yıl kesintisiz sıfır iş kazası), GenAI destekli otomasyon ve enerji & sürdürülebilirlik analitiği ile ölçülebilir etki sağlıyorum. PLC, SCADA ve endüstriyel protokoller (OPC UA, MQTT, Profinet) konusundaki derin uygulamalı uzmanlığımı güçlü yazılım/bulut ve liderlik yetkinlikleriyle (Node.js, React, Azure/AWS, Kubernetes) dengeliyorum. İnci Holding grup şirketleri çapında çoklu birincilik ve bir İnovasyon Özel Ödülü kazandım; uygulamalı makine öğrenmesi ve endüstriyel otomasyon alanında 5 bilimsel yayınım bulunuyor.",
  city: "İzmir/Türkiye",
  email: "emrecancioglu7@gmail.com",
  quote: "Dünyada görmek istediğiniz değişim siz olun.",
  social: {
    linkedin: "https://www.linkedin.com/in/emrecancioglu/",
    github: "https://github.com/emrecancioglu7",
    orcid: "https://orcid.org/0000-0002-9918-4668",
    // Not shown on the page — emitted as rel="me" links and JSON-LD sameAs so search and AI
    // engines connect these profiles to the same person.
    semanticScholar: "https://www.semanticscholar.org/author/2145809254",
    academia: "https://independent.academia.edu/E%C3%87anc%C4%B1o%C4%9Flu",
  },
  resumePdfUrl: "/pdf/Resume_EmreCANCIOGLU_TR.pdf",
} as const;

export const seo = {
  title: "Emre Çancıoğlu | Dijitalleşme ve Yapay Zeka Ekip Lideri",
  description:
    "Endüstriyel otomasyonda 9+ yıl: 3 üretim tesisinde OT dijitalleşmesi, kestirimci bakım, bilgisayarlı görü ile iş güvenliği ve GenAI otomasyonu yöneten ekip lideri.",
  locale: "tr_TR",
  ogImage: "/og/og-tr.png",
  ogImageAlt: "Emre Çancıoğlu — Dijitalleşme ve Yapay Zeka Ekip Lideri, Endüstriyel Otomasyon",
  employer: "İnci GS Yuasa",
  university: "İzmir Katip Çelebi Üniversitesi",
  country: "Türkiye",
} as const;

// Kept out of `highlights`, which also feed the share images and llms.txt: it is only true together with ui.about.safetyNote.
export const safetyRecord = { metric: "4", label: "Yıl Sıfır İş Kazası" };

export const highlights = [
  { metric: "9+", label: "Yıl Deneyim" },
  { metric: "3", label: "Tesis" },
  { metric: "2", label: "Kişilik Ekip" },
  { metric: "%57", label: "Maliyet Azaltımı" },
  { metric: "5", label: "Yayın" },
  { metric: "6", label: "Ödül" },
] as const;

// The first four are cards: `featured` = positions of the skills shown large (icons in SkillArea.tsx).
// Where a skill was used is found in the resume text, see skillUses.ts.
export const skillCategories = [
  {
    name: "OT Sistemleri",
    summary: "Saha ekipmanlarını MES ve SAP ile tek ve güvenli bir veri altyapısında birleştirmek.",
    proof: { value: "%25,76", label: "tesis genelinde makine kapsamı; 2026 hedefi olan %20'nin üzerinde" },
    featured: [0, 1, 5, 12, 18],
    skills: [
      "PLC (Siemens, Allen-Bradley, Mitsubishi)",
      "SCADA",
      "DCS",
      "HMI",
      "MES",
      "OPC UA",
      "MQTT",
      "Modbus (TCP/RTU)",
      "Profinet",
      "EtherNet/IP",
      "CC-Link",
      "Kepware",
      "Unified Namespace",
      "Digital Twin",
      "ISA-95",
      "NAT",
      "VLAN Segmentasyonu",
      "Endüstriyel Firewall",
      "IEC 62443",
    ],
  },
  {
    name: "YZ ve Veri",
    summary: "Arızaları, kalite sapmalarını ve iş güvenliği risklerini erkenden gösteren modeller geliştirmek ve devreye almak.",
    proof: { value: "4", label: "aktif kestirimci bakım ve kalite modeli" },
    featured: [0, 1, 2, 4],
    skills: [
      "Kestirimci Bakım",
      "Bilgisayarlı Görü",
      "Makine Öğrenmesi",
      "Derin Öğrenme",
      "GenAI/LLM Otomasyonu (RAG, n8n, Copilot, GPT, Claude)",
      "MLOps",
      "Edge Computing",
      "ETL/Stream Processing",
      "SPC",
      "Grafana",
      "Power BI",
      "Veri Analitiği",
    ],
  },
  {
    name: "Yazılım",
    summary: "Sahadan gelen veriyi izleme, raporlama ve iş akışı uygulamalarına dönüştürmek.",
    proof: { value: "156", label: "veritabanını özel yazılımla bir araya getiren altyapı" },
    featured: [0, 6, 9, 10, 11],
    skills: [
      "Node.js",
      "Express.js",
      "Django",
      "FastAPI",
      "REST API",
      "Kafka",
      "React",
      "Redux",
      "JavaScript",
      "TypeScript",
      "Python",
      "MS SQL",
      "MongoDB",
      "PostgreSQL",
      "DynamoDB",
      "Elasticsearch",
    ],
  },
  {
    name: "Bulut ve DevOps",
    summary: "Uygulamaları konteyner yapısında, otomatik ve tekrarlanabilir biçimde yayına almak.",
    proof: { value: "AWS", label: "bu web sitesini barındırıyor; sunucu tarafı Terraform ile kuruldu, yayın GitHub Actions ile yapılıyor" },
    featured: [0, 1, 2, 3, 5],
    skills: ["Azure", "AWS", "Docker", "Kubernetes", "Rancher", "Terraform", "Jenkins", "GitHub Actions", "NGINX", "MS IIS", "PM2", "Git"],
  },
  { name: "Liderlik", skills: ["Ekip Liderliği & Mentorluk", "Fonksiyonlar Arası İş Birliği", "Proje & Bütçe Yönetimi", "Aksiyon Odaklılık"] },
  { name: "Diller", skills: ["Türkçe (Anadil)", "İngilizce (Profesyonel)"] },
] as const;

export const awardsNote = "Cevdet İnci Teşvik Ödülleri, İnci Holding çapında (5 firma, 9+ fabrika) düzenlenir; İnci GS Yuasa Stars şirkete özeldir.";

export const awards = [
  { title: "Sustainability Business Awards", date: "2025", place: "İstanbul/TÜRKİYE", items: ["Finalist (Teknoloji & Yapay Zeka Kategorisi)"] },
  { title: "Cevdet İnci Teşvik Ödülleri", date: "2025", place: "İzmir/TÜRKİYE", items: ["Birincilik"] },
  { title: "İnci GS Yuasa Stars", date: "2025", place: "Manisa/TÜRKİYE", items: ["Üçüncülük"] },
  { title: "Cevdet İnci Teşvik Ödülleri", date: "2024", place: "İzmir/TÜRKİYE", items: ["Birincilik", "İnovasyon Özel Ödülü"] },
  { title: "İnci GS Yuasa Stars", date: "2024", place: "Manisa/TÜRKİYE", items: ["Birincilik"] },
  { title: "Cevdet İnci Teşvik Ödülleri", date: "2023", place: "İzmir/TÜRKİYE", items: ["Birincilik"] },
] as const;

// Özgeçmiş bölümündeki kısa özetler; her biri `slug` ile kendi sayfasına bağlanır (ayrıntılar publications.ts'de).
export const publications = [
  {
    slug: "energy-forecasting-battery-production-2026",
    graphLabel: "Enerji Tahmini",
    title: "13th International European Conference on Interdisciplinary Scientific Research",
    date: "May 2026",
    place: "Tiran, ARNAVUTLUK",
    role: "Yazar | Araştırmacı",
    topic:
      "Akü üretim hatlarında elektrik ve basınçlı hava tüketimini tahminleyen ML regresyon modelleri (XGBoost, LightGBM, GBM); kısa vadeli tahminlerde R² değeri 0,944'e kadar.",
  },
  {
    slug: "unified-namespace-mqtt-opc-ua-2024",
    graphLabel: "MQTT ve OPC UA ile UNS",
    title: "R&D & Innovation 2024",
    date: "Ara 2024",
    place: "Manisa, TÜRKİYE",
    role: "Yazar | Araştırmacı",
    topic: "Endüstri 4.0 ve IoT İçin Veri Entegrasyonu: MQTT, OPC UA ve Node.js ile Unified Namespace Tabanlı Dijital Dönüşüm.",
  },
  {
    slug: "fault-detection-poincare-ensemble-2021",
    graphLabel: "Proses Arıza Tespiti",
    title: "Human-Computer Interaction Optimization and Robotic Applications",
    date: "Haz 2021",
    place: "TÜRKİYE",
    role: "Yazar | Araştırmacı",
    topic:
      "Poincaré Grafiği ölçümlerinden Makine Öğrenmesi (topluluk öğrenmesi) yöntemleriyle proses kontrol sistemlerinde hata tespiti ve teşhisi; Tennessee Eastman Sürecinde sınıflandırma doğruluğu %89,5.",
  },
  {
    slug: "lstm-heart-sound-classification-2020",
    graphLabel: "LSTM ile Kalp Sesleri",
    title: "International Medical Device Conference",
    date: "Kas 2020",
    place: "Antalya, TÜRKİYE",
    role: "Yazar | Araştırmacı",
    topic:
      "Uzun-Kısa Vade Hafıza Tabanlı Kalp Ritmi Analizi ve Sınıflandırması: fonokardiyogram kayıtlarını Normal, Hırıltılı, Ekstrasistol ve Yapay kategorilerine %79,0 doğrulukla sınıflandıran bir LSTM modeli (Akıllı Sistemler ve Uygulamaları Dergisi, 3(1), 2020).",
  },
  {
    slug: "ecg-fpga-digital-filter-design-2020",
    graphLabel: "FPGA ile EKG Filtreleri",
    title: "Akıllı Sistemler ve Uygulamaları Dergisi",
    date: "2020",
    place: "İzmir, TÜRKİYE",
    role: "Yazar | Araştırmacı",
    topic:
      "ECG Verisi İçin Alanda Programlanabilir Kapı Dizileri ve MATLAB Tabanlı Dijital Filtre Tasarımı ve Gerçeklemesi: MATLAB System Generator ile FPGA üzerinde dört dijital filtre (alçak, yüksek, bant geçiren ve bant durduran) (3(1), 2020).",
  },
] as const;

export const certifications = [
  { title: '"Geleceği Sahipleniyoruz" Ciddi Oyunlar™ İle Geleceği Sahiplenen İnovasyon Projeleri', issuer: "41 North Business School", date: "Tem 2026" },
  { title: '"Geleceği Sahipleniyoruz" Blackbox Business Challenge™', issuer: "41 North Business School", date: "Haz 2026" },
  { title: "ISO 9001:2015 & IATF 16949:2016 Eğitimi", issuer: "KALMER Kalite Yönetim Merkezi", date: "Şub 2023" },
  { title: "ISO 9001:2015, ISO 14001:2015, ISO 45001:2018", issuer: "N-Sistem", date: "Kas 2021" },
  { title: "Hidrolik-Pnömatik Geliştirme ve Uyum Eğitimi (64 saat)", issuer: "Manisa Yunusemre Halk Eğitim Merkezi", date: "Şub 2020" },
  { title: "Veri Tabanı Yönetimi – SQL Geliştirme ve Uyum Eğitimi (56 saat)", issuer: "Manisa Yunusemre Halk Eğitim Merkezi", date: "Ara 2019" },
  { title: "Bilgisayar Destekli Proje Çizimi (AutoCAD) (160 saat)", issuer: "İzmir Halk Eğitim Merkezi", date: "Ara 2017" },
  { title: "Programlanabilir Lojik Kontrol (PLC) (296 saat)", issuer: "İzmir Halk Eğitim Merkezi", date: "Ara 2017" },
] as const;

export const experience = [
  {
    title: "Dijitalleşme ve Yapay Zeka Ekip Lideri",
    date: "Oca 2026 - Devam Ediyor",
    company: "İnci GS Yuasa / İnci Akü, Manisa/TÜRKİYE",
    // The job's card in the resume: one sentence, its scene (src/scenes/JourneyScene.tsx) and the
    // strongest results; every value must also be in the bullets
    summary: "Kestirimci bakım, iş güvenliği, enerji, finans ve satınalma alanlarındaki dijitalleşme ve yapay zeka projelerinin yönetilmesi.",
    scene: "plants",
    results: [
      { value: "300+", label: "yönetilen veri kanalı ve veritabanı bağlantısı" },
      { value: "15+", label: "bu görevde tamamlanan süreç iyileştirme projesi" },
      { value: "%58,62", label: "çalışanların kandaki kurşun seviyesinde azalma (katkı sağlandı)" },
    ],
    // One project of the job as STAR+X, taken from the bullets; the result continues `metric`
    star: {
      name: "Enerji tüketiminin görünür hale getirilmesi",
      metric: "200+",
      steps: [
        "Elektrik, su ve doğal gaz sayaçları uzaktan okunamıyordu, tüketim makine bazında izlenemiyordu.",
        "Tüketimi makine ve birim ürün bazında izlemek, tesisi ISO 50001 sertifikasyonuna hazırlamak.",
        "Sayaçlar uzaktan okumalı hale getirildi, altyapı veritabanı kuruldu ve SAP ile entegre bir enerji panosu geliştirildi.",
        "sayaç uzaktan okunuyor. Tüketim ve karbon ayak izi tek panoda izleniyor, tesis ISO 50001 sertifikasyonuna hazırlandı.",
        "Hava kaçağı tespit algoritması ve R² değeri 0,944'e ulaşan enerji tahmin modelleriyle izleme sürekli hale getirildi.",
      ],
    },
    bullets: [
      "3 üretim tesisinde OT dijitalleşmesi ve uygulamalı yapay zeka stratejisine liderlik ediyor; 2 kişilik bir mühendislik ekibini yönetiyor ve 10'dan fazla fonksiyon/departmanla koordinasyon sağlıyor. Göreve başladığından bu yana 15+ süreç iyileştirme projesi teslim etti.",
      "OT veri entegrasyon altyapısını PLC, SCADA, MES ve historian sistemleri genelinde 300+ yönetilen veri kanalı ve veritabanı bağlantısına büyüttü (önceki seviyenin yaklaşık 1,5 katı) — 2026 yılında 36 yeni üretim hattı/makine (fırınlar, değirmenler, montaj, dolum ve kaynak istasyonları) entegre etti, yılın %20 bağlantı hedefini aşarak tesis genelinde %25,76 makine kapsamına ulaştı ve herhangi bir kullanıcının tüm bağlı makineler için gerçek zamanlı özel alarmlar yapılandırabildiği, kendi kendine hizmet veren OPC UA tabanlı bir uyarı platformu kurdu.",
      "Uygulamalı yapay zeka portföyünü 4 aktif kestirimci bakım/kalite modeline ve 25 yapay zeka destekli otomasyon projesine büyüttü; günlerce süren raporlama döngülerini saniyelere indiren RAG tabanlı bilgi sistemleri ile GenAI/çoklu ajan iş akışları (n8n, Microsoft Copilot, GPT, Claude) dahil; tüm departmanların kendi yapay zeka ajanlarını oluşturmasını sağlayan AI Elçileri programını yürütüyor.",
      "Kurşun tozu maruziyeti yüksek alanlarda gerçek zamanlı hava kalitesi/partikül izlemesi kurarak çalışanların kandaki kurşun seviyesinin %58,62 oranında azaltılmasına katkı sağladı; ayrıca potansiyel bir yangın olayını önlemeye yardımcı olan gerçek zamanlı anomali tespiti devreye aldı.",
      "Ekip çalışmasıyla YOLO tabanlı iki bilgisayarlı görü güvenlik modelini devreye aldı: robot çalışma alanına insan girdiğinde robotu otomatik durduran AI-ODS ve kör noktalarda forklift-yaya ile forklift-forklift çarpışmalarını gerçek zamanlı ışık projeksiyonu uyarılarıyla önleyen AI-FDS — uygulandığı alanlarda 4 yıl kesintisiz sıfır iş kazası sağlandı.",
      "200+ elektrik, su ve doğal gaz sayacını uzaktan okumalı sayaçlara çevirdi, altyapı veritabanını kurdu ve makine bazlı enerji tüketimini, birim ürün başına enerji tüketimini ve karbon ayak izini görselleştiren bir enerji dashboard'u geliştirdi — SAP ile entegre ederek tesisi ISO 50001 sertifikasyonuna hazırladı.",
      "Kompresör basınç verisi, MES'ten gelen anlık üretim bilgisi ve SAP'den makine bazlı üretim teyit verilerini birleştiren bir hava kaçağı anomali tespit algoritması geliştirdi; erken müdahale ile kompresör enerji tüketimini azalttı.",
      "Planlanan üretim miktarlarına dayalı ML tabanlı enerji tahminlemesi ekledi (XGBoost, LightGBM, GBM regresyonu, R² değeri 0,944'e kadar); bu çalışma 13. Uluslararası Avrupa Disiplinlerarası Bilimsel Araştırmalar Konferansı'nda hakemli araştırma olarak yayınlandı (Tiran, Arnavutluk, Mayıs 2026).",
      "OT projelerine ek olarak finans ve satınalma süreçlerinin dijitalleşmesini üstlendi: brüt kârlılık, ticari alacak, satıcı borç yaşlandırma ve maliyet azaltma panolarını geliştirdi; ekiple birlikte seçilen hazır bir yapay zeka satınalma ajanını tekliflerin toplanması ve karşılaştırılması için devreye aldı.",
    ],
  },
  {
    title: "Kıdemli Operasyonel Teknolojiler (OT) Mühendisi",
    date: "Ara 2022 - Ara 2025",
    company: "İnci GS Yuasa / İnci Akü, Manisa/TÜRKİYE",
    summary: "Her akünün ham maddeden sevkiyata kadar izlenmesini sağlayan Unified Namespace mimarisinin kurulması.",
    scene: "trace",
    results: [
      { value: "%19", label: "operasyonel verimlilik artışı" },
      { value: "%90", label: "müşteri veri isteklerine daha hızlı yanıt" },
    ],
    // One project of the job as STAR+X, taken from the bullets; the result continues `metric`
    star: {
      name: "Raporlama ve kalite takibinin dijitalleştirilmesi",
      metric: "%60",
      steps: [
        "Makine verileri, test sonuçları ve kalite uyarıları ortak bir ekranda izlenemiyordu, raporlama uzun sürüyordu.",
        "Uçtan uca izlenebilirliği gerçek zamanlı raporlarla desteklemek ve raporlama süresini kısaltmak.",
        "Makine verilerini, birim ürün test sonuçlarını ve SPC tabanlı anomali uyarılarını gösteren Power BI raporları ve özel panolar geliştirildi.",
        "daha hızlı raporlama sağlandı ve yıllık 156 bin dolar tasarruf elde edildi.",
        "Aynı veri yapısı, fabrikanın dijital ikizini ve Dijital Ürün Pasaportu'nu beslemeye devam edecek şekilde kuruldu.",
      ],
    },
    bullets: [
      "SAP, MES ve PLC/SCADA/DCS tabanlı saha ekipmanlarını — OPC UA, MQTT, Kafka, Profinet, EtherNet/IP ve CC-Link üzerinden — enerji analizörleri ve üçüncü parti sistemlerle birleştiren bir Unified Namespace (UNS) mimarisi kurarak fabrikanın dijital ikizini oluşturdu; 20 kişilik bir ekibe liderlik ederek her akünün ham maddeden sevkiyata kadar tüm süreç ve test verilerini izlenebilir hale getirdi.",
      "OT ağ mimarisinin tasarım ve devreye alma sürecine liderlik etti; VLAN segmentasyonu, NAT ve endüstriyel firewall'lar üzerinde üretim sürekliliğini ve veri güvenliğini sağlamak için ISA-95/Purdue modeli ve IEC 62443 uyumlu 80+ yapılandırılmış siber güvenlik ve felaket kurtarma işlemi yürüttü.",
      "3 fabrikada 46 veri kanalı ve 156 veritabanından (MS SQL, MongoDB, PostgreSQL) oluşan altyapıyı özel bir Node.js/React/Redux/TypeScript yazılım yığını ve ETL/stream-processing hatlarıyla kurarak tamamen manuel olan saha iş akışlarını otonomlaştırdı; operasyonel verimliliği %19, veri güvenilirliğini %14 artırdı ve OEM/AFM müşterilerinin veri isteklerine yanıt süresini %90 iyileştirdi.",
      "Gerçek zamanlı makine verisi, birim ürün bazlı test sonuçları ve SPC tabanlı anomali uyarılarını gösteren Power BI raporları ve özel dashboard'larla uçtan uca izlenebilirlik sağladı — fabrikanın dijital ikizini güçlendirdi ve Digital Product Passport'unu besledi; raporlama süresini %60 kısalttı, yıllık $156K tasarruf sağladı.",
    ],
  },
  {
    title: "Yazılım Geliştirme / Otomasyon Lideri",
    date: "Oca 2022 - Kas 2022",
    company: "Doğuş Vana, Manisa/TÜRKİYE",
    summary: "Uluslararası su projelerinde kullanılan hidrolik kelebek vanalar için PLC ve SCADA kontrolünün, sayaçlar için LoRa tabanlı uzaktan okumanın geliştirilmesi.",
    scene: "valve",
    results: [
      { value: "%30", label: "kurum içi geliştirmeyle maliyet azalması" },
      { value: "%68", label: "birim maliyette yaklaşık azalma" },
    ],
    // One project of the job as STAR+X, taken from the bullets; the result continues `metric`
    star: {
      name: "Akıllı sulama hidrantı modüllerinin kurum içinde geliştirilmesi",
      metric: "%68",
      steps: [
        "Akıllı sulama hidrantının ön yükleme ve ultrasonik sayaç modülleri için dışarıdan tedarik edilen çözüm yüksek birim maliyet oluşturuyordu.",
        "Modülleri kurum içinde geliştirmek ve birim maliyeti düşürmek.",
        "TÜBİTAK TEYDEB 1501 kapsamında 3 kişilik çekirdek ekip yönetildi, gömülü yazılım ile masaüstü ve mobil uygulamalar geliştirildi.",
        "daha düşük birim maliyete ulaşıldı (yaklaşık değer).",
        "Satış sonrası teknik destek tamamen şirket içine taşındı.",
      ],
    },
    bullets: [
      "İtalya (8 adet Ø700mm), Dubai (2 adet Ø1400/Ø1500mm) ve Kolombiya (2 adet Ø700mm) için PLC kontrollü, Modbus TCP haberleşmeli bir SCADA sistemiyle hidrolik kelebek vana kontrolü geliştirdi; FAT/SAT testlerini tamamladı. Sistemi dışarıdan tedarik etmek yerine kurum içinde geliştirerek maliyetleri %30 azalttı (~1,5 milyon ₺ tasarruf).",
      "TÜBİTAK TEYDEB 1501'in ~3,5M ₺ bütçesinden sorumlu proje yürütücüsü olarak 3 kişilik çekirdek ekibi yönetti (farklı departmanlardan katkıyla 9+ kişilik ekibi koordine etti); akıllı sulama hidrantı sisteminin ön yükleme ve ultrasonik sayaç modülleri için gömülü yazılım ile masaüstü/mobil uygulamalar geliştirdi, dışarıdan tedarik edilen çözüme kıyasla birim maliyeti ~%68 azalttı ve satış sonrası teknik desteği tamamen şirket içine taşıdı.",
      "TÜBİTAK 2209-B akıllı tarımsal vana projesi (No: 119B412103138) kapsamında sanayi danışmanlığı yaparak sayaçlara LoRa tabanlı uzaktan okuma özelliği kazandırdı.",
    ],
  },
  {
    title: "Yazılım Geliştirme / Otomasyon Mühendisi",
    date: "Tem 2018 - Ara 2021",
    company: "Doğuş Vana, Manisa/TÜRKİYE",
    summary: "Kaynak döngü süresini %60 kısaltan iki otonom kaynak robotunun tasarlanması.",
    scene: "welder",
    results: [
      { value: "%23", label: "daha az sızdırmazlık kaynaklı kalite hatası" },
      { value: "10+", label: "otomasyon seviyesi artırılan makine" },
    ],
    // One project of the job as STAR+X, taken from the bullets; the result continues `metric`
    star: {
      name: "Kaynak sürecinin otomasyonu",
      metric: "%60",
      steps: [
        "Sızdırmazlık açısından kritik bölgedeki kaynak sürecinde döngü süresi ve kalite hataları iyileştirme gerektiriyordu.",
        "Döngü süresini kısaltmak ve sağlam, tutarlı bir kaynak kalitesi sağlamak.",
        "PLC/HMI kontrollü iki otonom kaynak robotu tasarlandı.",
        "daha kısa kaynak döngüsü elde edildi, sızdırmazlık kaynaklı kalite hataları %23 azaldı.",
        "Üretim ve bakım süreçleri, MES ve ERP entegrasyonuyla gerçek zamanlı ve departmanlar arası izlenir hale getirildi.",
      ],
    },
    bullets: [
      "PLC/HMI kontrollü iki otonom kaynak robotu tasarladı; sızdırmazlık açısından kritik bir bölgede sağlam ve kaliteli bir kaynak süreci sağladı, kaynak döngü süresini %60 kısaltıp sızdırmazlık kaynaklı kalite hatalarını %23 azalttı.",
      "Focas kütüphanesi ile CNC tezgahlarında, OPC UA ile PLC tabanlı makinelerde gerçek zamanlı izleme yaptı; REST API tabanlı veri toplama ve tarihsel veri tutma altyapısını kurdu.",
      "Üretim sahasındaki 10+ makinenin (blower test sistemi, MS SQL uygulamalı sızdırmazlık test ünitesi, kauçuk pres, boy tamamlama, polisaj robotu, testere, radyal matkap, kumlama vb.) eski, manuel panolarını yeniledi ve PLC yazılımlarını revize ederek otomasyon seviyelerini artırdı.",
      "MES ve ERP entegrasyonu ile üretim ve bakım süreçlerinin gerçek zamanlı, departmanlar arası takibini sağladı.",
    ],
  },
  {
    title: "Yarı Zamanlı Proje Mühendisi",
    date: "Tem 2017 - Haz 2018",
    company: "DİMES, İzmir/TÜRKİYE",
    summary: "Tamamen manuel bir PET şişe hattının otonom bir konveyör sistemine dönüştürülmesi.",
    scene: "bottles",
    results: [],
    // One project of the job as STAR+X, taken from the bullets; the result continues `metric`
    star: {
      name: "PET şişe hattının otomasyonu",
      metric: "",
      steps: [
        "PET şişe üretim hattı tamamen manuel olarak kontrol ediliyordu.",
        "Hattı otonom çalışan bir sisteme dönüştürmek.",
        "PLC tabanlı kontrol panosu tasarlandı ve konveyör sistemi otomasyona geçirildi.",
        "Hat, manuel kontrolden tam otonom çalışmaya geçirildi.",
        "Karıştırma tankları için geliştirilen PLC-SCADA yazılımıyla izlenebilirlik sağlandı, raporlama ve kalite süreçleri dijitalleştirildi.",
      ],
    },
    bullets: [
      "PET şişe üretim hattını tamamen manuel kontrolden tam otonom bir konveyör sistemine dönüştürdü; PLC tabanlı kontrol panosunu tasarladı.",
      "Karıştırma tankları için PLC-SCADA yazılımı geliştirerek tam izlenebilirlik sağladı, raporlama ve kalite süreçlerini dijitalleştirdi; kalite sapmalarının daha hızlı tespit ve kök neden analizini mümkün kıldı.",
    ],
  },
] as const;

export const education = [
  {
    title: "Elektrik-Elektronik Mühendisliği Yüksek Lisans",
    date: "Eyl 2019 - Haz 2022",
    school: "İzmir Katip Çelebi Üniversitesi, İzmir/TÜRKİYE",
    gpa: "4,00 üzerinden 3,64 (%100 İngilizce Bölüm)",
    thesisUrl: "https://hdl.handle.net/11469/3001",
    coursework: "İstatistiksel Proses Kontrol | Veri Toplama ve Kontrol | Uygulamalı Makine Öğrenmesi | Yapay Sinir Ağları.",
    thesis: "Poincaré Grafiği ve İstatistiksel Analize Dayalı ML ile Tennessee Eastman Sürecinin Hata Tespiti ve Teşhisi.",
  },
  {
    title: "Elektrik-Elektronik Mühendisliği Lisans",
    date: "Eyl 2014 - Tem 2019",
    school: "İzmir Katip Çelebi Üniversitesi, İzmir/TÜRKİYE",
    gpa: "4,00 üzerinden 3,14 (%100 İngilizce Bölüm)",
    coursework: "Proses Kontrol ve Enstrümantasyon | Mühendislikte Optimizasyon | Endüstriyel Otomasyon | Sinyaller ve Sistemler.",
    thesis: "PLC Tabanlı İnsan-Makine Arayüzü Kontrolü ile Silindirik Kaynak ve Parlatma Makinesi Tasarımı.",
  },
] as const;

// Each service starts from a need of the plant; every result must also be in the experience above (a test checks it)
export const services = [
  {
    icon: "cpu",
    need: "Veriler birbirinden kopuk sistemlerde tutuluyor.",
    title: "OT Dijitalleşmesi ve Unified Namespace",
    description: "Makineler, SCADA, MES ve ERP tek ve güvenli bir veri altyapısında birleştirilir; böylece her karar aynı veriye dayanır.",
    scope: [
      "Mevcut sistem ve protokollerin incelenmesi",
      "OPC UA ve MQTT ile makine bağlantıları",
      "IEC 62443 uyumlu ağ üzerinde Unified Namespace mimarisi",
    ],
    result: { value: "%14", label: "veri güvenilirliğinde artış" },
  },
  {
    icon: "cloud-check",
    need: "Raporlama ve takip süreçleri yoğun iş gücü gerektiriyor.",
    title: "Uygulamalı Yapay Zeka ve GenAI Otomasyonu",
    description: "Tekrarlayan raporlama ve takip işlerini yapay zeka ajanları üstlenir; modeller arıza ve kalite sapmalarını erkenden bildirir.",
    scope: [
      "Otomasyona uygun süreçlerin belirlenmesi",
      "Şirket verisiyle çalışan yapay zeka ajanları ve bilgi sistemleri",
      "Kestirimci bakım ve kalite modelleri",
    ],
    result: { value: "%60", label: "raporlama süresinde kısalma" },
  },
  {
    icon: "server",
    need: "İş güvenliği riskleri önceden tespit edilemiyor.",
    title: "İş Güvenliği için Bilgisayarlı Görü",
    description: "Kameralar tehlikeli alandaki kişileri algılar; robot otomatik olarak durur, kör noktalarda forklift sürücüleri uyarılır.",
    scope: [
      "Alanın risk analizi ve kamera yerleşimi",
      "Tesise uyarlanan algılama modeli",
      "Robot ve uyarı sistemleriyle bağlantı",
    ],
    result: { value: "4", label: "yıl boyunca, sistemlerin uygulandığı alanlarda sıfır iş kazası" },
  },
  {
    icon: "book",
    need: "Enerji tüketimi makine bazında izlenemiyor.",
    title: "Enerji ve Sürdürülebilirlik Analitiği",
    description: "Tüketim makine ve ürün bazında izlenir; kaçaklar ve sapmalar erkenden tespit edilir.",
    scope: [
      "Sayaçların uzaktan okunur hale getirilmesi",
      "Enerji ve karbon ayak izi panoları",
      "Tüketim tahmini ve ISO 50001 hazırlığına destek",
    ],
    result: { value: "200+", label: "uzaktan okunur hale getirilen elektrik, su ve doğal gaz sayacı" },
  },
  {
    icon: "code",
    need: "Hazır yazılımlar süreç gereksinimlerini karşılamıyor.",
    title: "Özel Yazılım ve Bulut",
    description: "Tesisin kendi süreçlerine göre web uygulamaları geliştirilir ve mevcut sistemlere bağlanır.",
    scope: [
      "İhtiyaç analizi ve arayüz tasarımı",
      "Canlı panolar, iş akışları ve entegrasyonlar",
      "Tesiste veya bulutta otomatik yayın",
    ],
    result: { value: "%19", label: "saha iş akışlarında operasyonel verimlilik artışı" },
  },
] as const;

// Short answers that stand on their own: search and answer engines quote them (FAQPage in src/seo/site.ts).
// General explanations plus facts that the site already states; no figures, they belong to the resume.
export const faq = [
  {
    question: "Emre Çancıoğlu kimdir?",
    answer: "Emre Çancıoğlu, Manisa'da İnci GS Yuasa'da (İnci Akü) görev yapan Dijitalleşme ve Yapay Zeka Ekip Lideri ve elektrik-elektronik yüksek mühendisidir. Operasyonel teknolojilerin (OT) dijitalleşmesi, Unified Namespace mimarisi, kestirimci bakım, bilgisayarlı görü ile iş güvenliği ve üretimde yapay zeka ajanları alanlarında çalışır.",
  },
  {
    question: "Unified Namespace nedir?",
    answer: "Unified Namespace (UNS), bir tesisteki her sistemin verisini tanımlı bir adresle yayınladığı ve ihtiyaç duyduğu veriyi okuduğu merkezi ve canlı bir veri yapısıdır. Makineler, SCADA, MES ve ERP noktadan noktaya değil, tek bir bağlantıyla bu yapıya bağlanır. Bu sistemlerin yerini almaz; hepsine ortak ve doğrulanmış tek bir veri kaynağı sunar.",
  },
  {
    question: "Eski makineler dijital veri altyapısına bağlanabilir mi?",
    answer: "Çoğu durumda evet, makinenin değiştirilmesi gerekmez. Kontrol ünitesinin uygun bir arayüzü varsa veriler OPC UA veya Modbus gibi protokollerle okunur. Makine manuel kontrol ediliyorsa önce kontrol panosu ve PLC yazılımı yenilenir. CNC tezgahları ise üreticinin kütüphanesiyle, örneğin Focas ile okunabilir.",
  },
  {
    question: "Üretim (OT) ağı siber saldırılara karşı nasıl korunur?",
    answer: "Ağ bölgelere ayrılır: üretim hücreleri ayrı VLAN'lara, sunucular kendi seviyesine, ofis ağı ise bir tampon bölgenin (DMZ) arkasına alınır. Firewall'lar yalnızca tanımlı bağlantılara izin verir. Çerçeveyi ISA-95/Purdue modeli ve IEC 62443 standardı belirler; felaket kurtarma, bir olayın ardından üretimin sürekliliğini güvence altına alır.",
  },
  {
    question: "Kestirimci bakım nasıl çalışır?",
    answer: "Titreşim, sıcaklık veya basınç gibi sensör verileri sürekli izlenir ve bir model makinenin normal davranışını öğrenir. Veriler bu davranıştan saptığında sorumlu ekip arıza oluşmadan bilgilendirilir. Böylece bakım, plansız bir duruş sırasında değil, planlı olarak yapılır.",
  },
  {
    question: "Bilgisayarlı görü iş güvenliğini nasıl artırır?",
    answer: "Kameralar tehlikeli alanı izler, algılama modeli insanları ve araçları gerçek zamanlı olarak tanır. Bir kişi robotun çalışma alanına girdiğinde robot otomatik olarak durur. Kör noktalarda ışık projeksiyonları forklift sürücülerini ve yayaları uyarır. Bu sistemler mevcut güvenlik donanımlarını tamamlar.",
  },
  {
    question: "Enerji tüketimi makine bazında nasıl izlenir?",
    answer: "Elektrik, su ve doğal gaz sayaçları uzaktan okunur hale getirilir ve verileri üretim verileriyle tek bir veritabanında birleştirilir. Böylece makine ve birim ürün başına tüketim görülür, kaçaklar ve sapmalar erkenden tespit edilir, ISO 50001 hazırlığı desteklenir.",
  },
  {
    question: "Bir dijital dönüşüm projesine nereden başlanmalıdır?",
    answer: "Bir teknolojiyle değil, net bir ihtiyaçla başlanmalıdır. Mevcut sistemler ve veriler incelenir, ölçülebilir bir hedef belirlenir ve çözüm önce tek bir hat veya süreçte denenir. Yalnızca hedefine ulaşan pilot uygulama diğer hatlara yaygınlaştırılır.",
  },
] as const;
