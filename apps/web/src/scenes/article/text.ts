import type { Lang } from "../text";

// The words in the moving pictures of the articles. Lists have the same order as the lists in the scenes.
const tr = {
  // Eski PLC'ler
  machineState: "Makinenin durumu",
  connectionTags: ["OPC UA", "Ağ geçidi", "Seri → Ethernet", "Giriş modülü", "Yeni pano"],
  value: {
    label: "Animasyon: PLC'deki ham 718 değeri ölçeklenir, birim ve kalite bilgisiyle yayınlanır; bağlantı koptuğunda kalitesi belirsiz olur.",
    memory: "PLC belleği",
    gateway: "Ağ geçidi",
    scale: "× 0,1",
    fields: [["ad", "pres/sicaklik"], ["deger", "71,8"], ["birim", "°C"]],
    quality: "kalite",
    good: "iyi",
    uncertain: "belirsiz",
    steps: [
      "PLC belleğinde yalnızca bir tam sayı var.",
      "Ağ geçidi ölçeği uygular: 718 × 0,1 = 71,8.",
      "Değer; adı, birimi, zamanı ve kalitesiyle yayınlanır.",
      "Bağlantı koptu: son değer artık güncel sayılmaz.",
      "Bağlantı geri geldi: değer yeniden güvenilir.",
    ],
  },
  plc: {
    label: "PLC'nin bağlantısı",
    networks: ["Doğrudan ağa bağlı", "Ağ geçidi ve güvenlik duvarı"],
    texts: ["Aynı ağdaki her cihaz PLC'ye ulaşabilir.", "Veri dışarı çıkar, istenmeyen istek güvenlik duvarında durur."],
    office: "Ofis ağı",
  },
  // MQTT ve OPC UA
  payload: {
    label: "MQTT mesajının biçimi",
    formats: ["Yalnızca sayı", "Ortak biçim"],
    receiver: "Alıcının bildikleri",
    fields: ["Değer", "Birim", "Zaman", "Kalite"],
    values: ["71,8", "°C", "08:30:00", "iyi"],
    opcUaMessage: ["Değer: 71,8 (Float)", "Durum: iyi", "Kaynak zamanı: 08:30:00"],
    agreedMessage: ["{", '  "deger": 71.8,', '  "birim": "°C",', '  "zaman": "08:30:00",', '  "kalite": "iyi"', "}"],
    ifDefined: "tanımlıysa",
    unknown: "bilinmiyor",
    results: ["Sayı gelir, ancak alıcı ne anlama geldiğini tahmin etmek zorundadır.", "Ortak biçimle MQTT mesajı da kendi kendini açıklar."],
  },
  readers: {
    sides: ["Doğrudan OPC UA", "MQTT merkezi ile"],
    unit: "makineye bağlantı",
    systems: "Veriyi kullanan sistem",
    describe: (side: string, systems: number, links: number) => `${side}: ${systems} sistem için makineye ${links} bağlantı`,
  },
  // Unified Namespace
  connections: {
    sides: ["Noktadan noktaya", "Ortak merkez"],
    unit: "bağlantı",
    systems: "Sistem sayısı",
    describe: (side: string, systems: number, links: number) => `${side}: ${systems} sistem için ${links} bağlantı`,
  },
  // OEE
  lines: { names: ["Hat A", "Hat B"], loss: "Kayıp", losses: ["uzun duruşlar", "yavaş çalışma"], rates: ["Kullanılabilirlik", "Performans", "Kalite"] },
  calculator: { bars: ["Planlanan süre", "Çalışma süresi", "Toplam üretim", "Sağlam ürün"], sliders: ["Duruş", "Toplam adet", "Hatalı adet"], minutes: "dk", parts: "adet" },
  // OT ağı
  spread: {
    label: "Ağ yapısı",
    networks: ["Düz ağ", "Bölümlendirilmiş ağ"],
    cells: ["Ofis", "Hücre 1", "Hücre 2"],
    affected: "Etkilenen cihaz",
    describe: (network: string, all: number, hit: number) => `${network}: ${all} cihazdan ${hit} tanesi etkilendi`,
  },
  links: {
    label: "Bağlantı",
    items: [
      ["SCADA → PLC", "İzin verilir: aynı üretim hücresinde, tanımlı bir bağlantıdır."],
      ["Ofis bilgisayarı → PLC", "Engellenir: ofis ağı PLC'ye doğrudan ulaşamaz."],
      ["Historian → ERP", "İzin verilir: veri, tampon bölgedeki sunucu üzerinden aktarılır."],
      ["Üreticinin uzaktan erişimi", "Koşullu: bağlantı DMZ'de karşılanır, kimlik doğrulanır, süreyle sınırlanır."],
    ],
  },
  // Kestirimci bakım
  strategies: {
    label: "Bakım yaklaşımı",
    condition: "Parçanın durumu",
    time: "Zaman →",
    stops: "Plansız duruş",
    changes: "Parça değişimi",
    items: [
      ["Arıza sonrası", "Parça sonuna kadar kullanılır, ancak her değişim plansız bir duruştur."],
      ["Periyodik", "Plansız duruş önlenir, ancak ömrü bitmemiş parçalar da değiştirilir."],
      ["Kestirimci", "Parça, bozulma belirtisi görüldüğünde ve planlı olarak değiştirilir."],
    ],
  },
  threshold: {
    failure: "Arıza",
    limit: "Eşik",
    day: "Gün →",
    slider: "Uyarı eşiği",
    falseAlerts: "Yanlış uyarı",
    left: "Arızadan önce kalan",
    days: (count: number) => `${count} gün`,
    low: "Eşik düşük: ağır yükte bile uyarı geliyor, ekip zamanla uyarılara bakmaz olur.",
    high: "Eşik yüksek: uyarı geldiğinde hazırlık için çok az zaman kalıyor.",
    balanced: "Dengeli: yanlış uyarı yok, bakımı planlayacak zaman var.",
  },
};

const en: typeof tr = {
  machineState: "State of the machine",
  connectionTags: ["OPC UA", "Gateway", "Serial → Ethernet", "Input module", "New panel"],
  value: {
    label: "Animation: the raw value 718 in the PLC is scaled and published with its unit and quality; when the connection is lost, its quality becomes uncertain.",
    memory: "PLC memory",
    gateway: "Gateway",
    scale: "× 0.1",
    fields: [["name", "press/temperature"], ["value", "71.8"], ["unit", "°C"]],
    quality: "quality",
    good: "good",
    uncertain: "uncertain",
    steps: [
      "The PLC memory holds only an integer.",
      "The gateway applies the scale: 718 × 0.1 = 71.8.",
      "The value is published with its name, unit, time and quality.",
      "Connection lost: the last value no longer counts as current.",
      "Connection restored: the value is reliable again.",
    ],
  },
  plc: {
    label: "How the PLC is connected",
    networks: ["Directly on the network", "Gateway and firewall"],
    texts: ["Every device on the same network can reach the PLC.", "Data goes out; an unwanted request stops at the firewall."],
    office: "Office network",
  },
  payload: {
    label: "Format of the MQTT message",
    formats: ["Number only", "Agreed format"],
    receiver: "What the receiver knows",
    fields: ["Value", "Unit", "Time", "Quality"],
    values: ["71.8", "°C", "08:30:00", "good"],
    opcUaMessage: ["Value: 71.8 (Float)", "Status: good", "Source time: 08:30:00"],
    agreedMessage: ["{", '  "value": 71.8,', '  "unit": "°C",', '  "time": "08:30:00",', '  "quality": "good"', "}"],
    ifDefined: "if defined",
    unknown: "unknown",
    results: ["A number arrives, but the receiver has to guess what it means.", "With an agreed format, the MQTT message explains itself too."],
  },
  readers: {
    sides: ["OPC UA directly", "With an MQTT broker"],
    unit: "connections to the machine",
    systems: "Systems using the data",
    describe: (side, systems, links) => `${side}: ${links} connections to the machine for ${systems} systems`,
  },
  connections: {
    sides: ["Point to point", "Common center"],
    unit: "connections",
    systems: "Number of systems",
    describe: (side, systems, links) => `${side}: ${links} connections for ${systems} systems`,
  },
  lines: { names: ["Line A", "Line B"], loss: "Loss", losses: ["long stops", "slow running"], rates: ["Availability", "Performance", "Quality"] },
  calculator: { bars: ["Planned time", "Running time", "Total output", "Good products"], sliders: ["Stops", "Total count", "Faulty count"], minutes: "min", parts: "pcs" },
  spread: {
    label: "Network structure",
    networks: ["Flat network", "Segmented network"],
    cells: ["Office", "Cell 1", "Cell 2"],
    affected: "Affected devices",
    describe: (network, all, hit) => `${network}: ${hit} of ${all} devices affected`,
  },
  links: {
    label: "Connection",
    items: [
      ["SCADA → PLC", "Allowed: a defined connection within the same production cell."],
      ["Office computer → PLC", "Blocked: the office network cannot reach the PLC directly."],
      ["Historian → ERP", "Allowed: data is transferred through the server in the buffer zone."],
      ["Manufacturer's remote access", "Conditional: received in the DMZ, authenticated and limited in time."],
    ],
  },
  strategies: {
    label: "Approach to maintenance",
    condition: "Condition of the part",
    time: "Time →",
    stops: "Unplanned stops",
    changes: "Parts replaced",
    items: [
      ["Reactive", "The part is used to the end, but every replacement is an unplanned stop."],
      ["Preventive", "Unplanned stops are avoided, but parts with life left are replaced too."],
      ["Predictive", "The part is replaced as planned, when signs of deterioration appear."],
    ],
  },
  threshold: {
    failure: "Failure",
    limit: "Limit",
    day: "Day →",
    slider: "Alert limit",
    falseAlerts: "False alerts",
    left: "Left before failure",
    days: (count) => `${count} days`,
    low: "Limit too low: even a heavy load raises an alert, and the team stops looking.",
    high: "Limit too high: very little time is left to prepare when the alert arrives.",
    balanced: "Balanced: no false alerts, and enough time to plan the maintenance.",
  },
};

export const articleSceneText: Record<Lang, typeof tr> = { en, tr };
