import type { ServiceSceneName } from "../scenes/text.ts";

// Articles (/tr/yazilar/<slug>), in Turkish only so far; texts approved by the owner. Facts about projects come
// only from the resume and the publications. In the texts **bold**, `code` and [links](/address) work, nothing else.
/** The moving pictures in scenes/article; `gateway` and `hub` are covers */
export type ArticleSceneName = "gateway" | "hub" | "methods" | "value" | "network" | "temperature" | "connections";

export type ArticleBlock = string | { list: readonly string[] } | { steps: readonly string[] } | { code: string } | { head: readonly string[]; rows: readonly (readonly string[])[] } | { scene: ArticleSceneName; caption: string } | { figures: readonly { metric: string; label: string }[] };

export type Article = {
  slug: string;
  title: string;
  /** Title for search engines, without the name */
  seoTitle: string;
  /** For search engines and the list, 160 characters at most */
  description: string;
  /** YYYY-MM-DD. Change `updated` only when the text changes. */
  published: string;
  updated: string;
  /** The moving picture at the top and on the card in the list, and what it shows */
  cover: { scene: ArticleSceneName; label: string };
  /** The service and the publication on the same subject; both link back to the article */
  service: ServiceSceneName;
  publication?: string;
  intro: readonly string[];
  sections: readonly { title: string; blocks: readonly ArticleBlock[] }[];
  questions: readonly { question: string; answer: string }[];
};

export const articleList = {
  path: "/tr/yazilar",
  title: "Teknik Yazılar",
  intro: "Üretim tesislerinde veri altyapısı, OT dijitalleşmesi ve yapay zeka üzerine, saha deneyimine dayanan teknik yazılar.",
};

/** Ways to connect a machine; the scene beside the table shows the same rows */
export const connectionMethods = {
  head: ["Makinenin durumu", "Uygun yöntem", "PLC programına müdahale"],
  rows: [
    ["OPC UA desteği var", "Doğrudan bağlantı", "Genellikle yalnızca ayar"],
    ["Ethernet var, OPC UA yok", "OPC sunucusu veya ağ geçidi", "Çoğunlukla gerekmez"],
    ["Yalnızca seri port var", "Seri haberleşmeyi Ethernet'e çeviren ağ geçidi", "Bazen gerekir"],
    ["Haberleşme çıkışı yok", "Ek giriş modülü veya harici sensör", "Gerekmez"],
    ["Kontrol sistemi ömrünü doldurmuş", "Panonun ve PLC'nin yenilenmesi", "Yeniden yazılır"],
  ],
} as const;

// Newest first
export const articles: readonly Article[] = [
  {
    slug: "eski-plc-veri-toplama",
    title: "Eski PLC'lerden veri nasıl toplanır? OPC UA ve MQTT ile adım adım",
    seoTitle: "Eski PLC'lerden Veri Toplama: OPC UA ve MQTT",
    description: "Eski bir PLC'den veri toplamak için çoğu zaman PLC'yi değiştirmek gerekmez. OPC UA, MQTT ve ağ geçidiyle yöntem seçimi, yedi adım ve güvenlik önlemleri.",
    published: "2026-12-27",
    updated: "2026-12-27",
    cover: { scene: "gateway", label: "Animasyon: eski makinelerin ham verileri ağ geçidinden geçip anlamlı biçimde izleme ekranına ulaşıyor." },
    service: "cpu",
    publication: "unified-namespace-mqtt-opc-ua-2024",
    intro: [
      "**Eski bir PLC'den veri toplamak için çoğu zaman PLC'yi değiştirmek gerekmez.** Araya bir ağ geçidi veya OPC sunucusu konur. Bu katman makineyle kendi protokolünde konuşur, veriyi OPC UA veya MQTT ile üst sistemlere iletir. Haberleşme çıkışı hiç olmayan makinelerde ise sinyal, ek bir giriş modülü veya sensörle dışarıdan alınır.",
    ],
    sections: [
      {
        title: "Önce makineyi tanıyın",
        blocks: [
          "\"Eski PLC\" tek bir durum değildir. Doğru yöntem, makinenin bugün neyi desteklediğine bağlıdır.",
          connectionMethods,
          { scene: "methods", caption: "Makinenizin durumunu seçin, uygun bağlantıyı görün." },
          "Sahaya çıkmadan önce her makine için şu bilgileri toplayın: PLC'nin marka ve modeli, boş haberleşme portu, kullanılan protokol, güncel program yedeği ve garanti durumu. Program yedeği yoksa ilk iş onu almaktır.",
        ],
      },
      {
        title: "OPC UA ve MQTT ne işe yarar?",
        blocks: [
          "Bu iki teknoloji birbirinin rakibi değil, tamamlayıcısıdır.",
          {
            list: [
              "**OPC UA**, makineden veri okumada güçlüdür. Değeri veri tipi, zaman bilgisi ve kalite durumuyla birlikte verir.",
              "**MQTT**, veriyi çok sayıda sisteme dağıtmada güçlüdür. Hafiftir ve veriyi gönderenle kullananı birbirinden ayırır.",
            ],
          },
          "Yaygın bir kurulumda ağ geçidi makineyi OPC UA veya makinenin kendi protokolüyle okur, sonucu MQTT ile merkeze yayınlar. Merkezin nasıl düzenleneceğini [Unified Namespace yazısında](/tr/yazilar/unified-namespace-nedir) anlattım.",
        ],
      },
      {
        title: "Adım adım veri toplama",
        blocks: [
          {
            steps: [
              "**Soruyu belirleyin.** \"Bu makine neden duruyor?\" gibi tek bir soruyla başlayın. Hangi verinin gerektiğini bu soru söyler.",
              "**Az sayıda sinyal seçin.** Çalışma durumu, üretim adedi, alarm ve bir iki proses değeri çoğu zaman iyi bir başlangıçtır.",
              "**Yalnızca okuyun.** Veri toplama bağlantısına PLC'ye yazma yetkisi vermeyin.",
              "**Okuma sıklığını ihtiyaca göre ayarlayın.** Fırın sıcaklığı için birkaç saniye yeterli olabilir. Gereksiz sık okuma, eski PLC'nin haberleşmesini yorabilir.",
              "**Veriye anlam ekleyin.** Birim, ölçek ve zaman bilgisi olmayan bir sayı, başka bir sistemde yanlış yorumlanır.",
              "**Kopmaya hazırlanın.** Ağ kesildiğinde veriyi geçici olarak saklayan ve sonra gönderen bir yapı kurun.",
              "**Sahada doğrulayın.** Ekrandaki değeri makinenin göstergesiyle yan yana karşılaştırın.",
            ],
          },
        ],
      },
      {
        title: "Örnek: ham değerden anlamlı veriye",
        blocks: [
          "Eski PLC'lerde değerler çoğunlukla ölçeklenmemiş tam sayılar olarak tutulur. Örneğin 71,8 °C, bellekte `718` olarak durabilir. Ağ geçidinde ölçek uygulanır ve değer anlamıyla birlikte yayınlanır:",
          { code: "Konu: tesis/hat-a/pres/sicaklik" },
          { code: "{ \"deger\": 71.8, \"birim\": \"°C\", \"zaman\": \"2026-01-15T08:30:00+03:00\", \"kalite\": \"iyi\" }" },
          { scene: "value", caption: "Tek bir değerin yolculuğu: ham sayıdan güvenilir veriye." },
          "Kalite bilgisi önemlidir. Bağlantı koptuğunda son değerin ekranda \"güncel\" gibi kalması, hiç veri olmamasından daha yanıltıcıdır.",
        ],
      },
      {
        title: "Güvenliği sonraya bırakmayın",
        blocks: [
          "Eski PLC'lerin çoğunda kimlik doğrulama yoktur. Ağa bağlanan bir PLC'ye, aynı ağdaki herkes ulaşabilir.",
          { scene: "network", caption: "Aynı PLC, iki farklı ağ yapısı. Karşılaştırmak için seçin." },
          {
            list: [
              "PLC'yi ofis ağına veya internete doğrudan açmayın. Arada ağ geçidi ve güvenlik duvarı bulunsun.",
              "Üretim ağını bölümlendirin. ISA-95/Purdue modeli ve IEC 62443 bunun için iyi bir çerçeve sunar.",
              "OPC UA'da sertifika ve kullanıcı doğrulaması kullanın, anonim erişimi kapatın.",
              "MQTT'de TLS, kullanıcı bilgisi ve konu bazında yetki tanımlayın.",
            ],
          },
        ],
      },
      {
        title: "Uygulamadan örnekler",
        blocks: [
          "**Farklı makineler, farklı yöntemler.** Hidrolik vana üretilen bir tesiste CNC tezgahlarını Focas kütüphanesiyle, PLC tabanlı makineleri OPC UA ile gerçek zamanlı izledim. Veriler REST API tabanlı bir altyapıda toplanıyor ve geçmişe dönük saklanıyordu.",
          "**Bazen doğru cevap yenilemektir.** Aynı tesiste sızdırmazlık test ünitesi, kauçuk pres, testere ve kumlama gibi 10'dan fazla makinenin eski, manuel panolarını yeniledim ve PLC yazılımlarını revize ettim. Böylece makinelerin otomasyon seviyesi de arttı.",
          "**Ölçek büyüyünce düzen önem kazanır.** Akü üretiminde OPC UA, MQTT, Kafka, Profinet, EtherNet/IP ve CC-Link kullanan sistemleri ortak bir yapıda birleştirdik. 2026'da 36 yeni üretim hattı ve makine ekledik. Bağlı makinelerde kullanıcılar kendi alarmlarını OPC UA tabanlı bir platformdan tanımlayabiliyor.",
        ],
      },
      {
        title: "Sık yapılan hatalar",
        blocks: [
          {
            list: [
              "**Her şeyi toplamak.** Kullanılmayan yüzlerce sinyal, bakım yükü ve depolama maliyeti getirir.",
              "**Etiket adlarını olduğu gibi taşımak.** `DB12.DBW4` gibi bir ad, PLC'yi programlayan kişi dışında kimseye bir şey anlatmaz.",
              "**Zaman bilgisini ihmal etmek.** Saatleri eşitlenmemiş iki makinenin olayları doğru sıraya dizilemez.",
              "**Üretim sırasında deneme yapmak.** İlk bağlantıyı planlı bir duruşta, bakım ekibiyle birlikte kurun.",
            ],
          },
        ],
      },
      {
        title: "PLC ne zaman yenilenmeli?",
        blocks: [
          "Yedek parçası bulunmayan, program yedeği olmayan veya sık arıza veren bir PLC'ye ağ geçidi eklemek asıl sorunu çözmez, yalnızca erteler. Bu durumda yenileme, veri toplamanın ön koşuludur. Makine güvenilir çalışıyorsa ağ geçidi genellikle daha hızlı ve daha düşük risklidir.",
        ],
      },
    ],
    questions: [
      { question: "Veri toplamak PLC'yi yavaşlatır mı?", answer: "Az sayıda sinyal makul aralıklarla okunduğunda etkisi genellikle ihmal edilebilir. Çok sık ve dağınık okuma eski modellerde haberleşmeyi yavaşlatabilir. Bu nedenle bağlantıdan önce ve sonra çevrim süresini karşılaştırın." },
      { question: "Makine durdurulmadan bağlantı kurulabilir mi?", answer: "Boş bir haberleşme portu varsa çoğu zaman evet. Donanım eklenecekse veya PLC ayarı değişecekse planlı bir duruş gerekir." },
      { question: "Makinenin garantisi etkilenir mi?", answer: "Etkilenebilir. Özellikle PLC programı veya pano değişecekse önce makine üreticisinin yazılı onayını alın." },
    ],
  },
  {
    slug: "unified-namespace-nedir",
    title: "Unified Namespace nedir? Klasik SCADA/MES entegrasyonundan farkı",
    seoTitle: "Unified Namespace Nedir? Klasik Entegrasyondan Farkı",
    description: "Unified Namespace (UNS), tesisin güncel verilerini ortak bir adlandırmayla tek merkezde toplar. Klasik SCADA/MES entegrasyonundan farkı ve ilk adımlar.",
    published: "2026-12-27",
    updated: "2026-12-27",
    cover: { scene: "hub", label: "Animasyon: makineler verilerini tek bir merkeze gönderiyor, tüm sistemler aynı veriyi oradan alıyor." },
    service: "cpu",
    publication: "unified-namespace-mqtt-opc-ua-2024",
    intro: [
      "**Unified Namespace (UNS), bir tesisteki makinelerin ve yazılımların güncel verilerini ortak bir adlandırma yapısıyla tek bir merkezde paylaştığı veri mimarisidir.** Klasik entegrasyonda sistemler birbirine tek tek bağlanır. UNS'te ise her sistem yalnızca merkeze bağlanır: verisini oraya yayınlar, ihtiyaç duyduğu veriyi oradan alır. UNS; SCADA, MES veya ERP'nin yerini almaz, aralarındaki veri alışverişini düzenler.",
    ],
    sections: [
      {
        title: "Sorun: aynı pres, beş farklı sıcaklık",
        blocks: [
          "Bir presin sıcaklığını beş ayrı sistemin kullandığını düşünün. Biri 71,8 °C gösterir, biri 64 °C. Üçüncüsü değeri Fahrenheit olarak okur, dördüncüsü 40 dakika önceki veriyi gösterir, beşincisine ise hiç veri gelmez.",
          "Bu örnek temsilîdir, ancak nedeni pek çok tesiste aynıdır: her sistem veriyi kendi bağlantısıyla, kendi adıyla ve kendi zamanlamasıyla alır. Toplantıda önce sorunun nedeni değil, hangi rakamın doğru olduğu konuşulur.",
          { scene: "temperature", caption: "Temsilî örnek: beş farklı değerden tek ve doğrulanmış değere. İlk adımı seçerseniz baştan oynar." },
          "Benim çalıştığım sahada sorun daha temel bir yerdeydi. Makine verileri, test sonuçları ve kalite uyarıları ortak bir ekranda izlenemiyordu ve saha iş akışları manuel yürütülüyordu. Bu nedenle raporlama uzun sürüyordu. Bir müşteri tek bir ürünün geçmişini sorduğunda, yanıt farklı kaynaklardan elle derleniyordu.",
        ],
      },
      {
        title: "Klasik entegrasyon neden zorlaşır?",
        blocks: [
          "Noktadan noktaya bağlantı, iki sistem için en hızlı çözümdür. Sorun, sistem sayısı arttıkça başlar. On sistemin her biri diğerleriyle konuşacaksa 45 ayrı bağlantı gerekebilir. Ortak bir merkezde ise on bağlantı yeterlidir.",
          { scene: "connections", caption: "Sistem sayısını değiştirin, bağlantı sayısının nasıl arttığını görün." },
          "Her bağlantının kendi veri biçimi, yetkisi ve bakım ihtiyacı vardır. Bir PLC'de tek bir etiketin adı değiştiğinde hangi raporların bozulacağını önceden görmek güçleşir.",
        ],
      },
      {
        title: "İki yaklaşımın karşılaştırması",
        blocks: [
          {
            head: ["Konu", "Klasik entegrasyon", "Unified Namespace"],
            rows: [
              ["Bağlantı", "Sistemler birbirine tek tek bağlanır", "Her sistem yalnızca merkeze bağlanır"],
              ["Veri akışı", "Çoğunlukla belirli aralıklarla sorgulanır", "Değer değiştiğinde yayınlanır"],
              ["Adlandırma", "Her sistemde farklı olabilir", "Tüm tesiste ortaktır"],
              ["Yeni sistem eklemek", "Her kaynak için ayrı çalışma gerekir", "Tek bağlantı ve yetki tanımı gerekir"],
              ["Yetki yönetimi", "Bağlantılara dağılmıştır", "Merkezden yönetilir"],
              ["Uygun olduğu durum", "Az sayıda ve nadiren değişen sistem", "Çok sayıda ve büyüyen sistem"],
            ],
          },
        ],
      },
      {
        title: "Nasıl çalışır?",
        blocks: [
          "**1. Makine verisi alınır.** PLC ve SCADA verileri çoğunlukla OPC UA ile okunur. Bu protokolü desteklemeyen [eski makineler için bir ağ geçidi](/tr/yazilar/eski-plc-veri-toplama) kullanılabilir.",
          "**2. Veriye ad ve anlam verilir.** Ham \"71,8\" değeri tek başına bir şey ifade etmez. Ortak yapıda değerin bir adresi olur:",
          { code: "tesis/hat-a/pres/sicaklik" },
          "Değerin yanında birimi ve zamanı da taşınır:",
          { code: "{ \"deger\": 71.8, \"birim\": \"°C\", \"zaman\": \"2026-01-15T08:30:00+03:00\" }" },
          "**3. Veri merkeze yayınlanır.** Merkezde genellikle bir MQTT sunucusu (broker) bulunur. Kaynak, değeri bir kez yayınlar.",
          "**4. İhtiyaç duyan sistem abone olur.** Bakım ekranı, MES, raporlama aracı ve yapay zeka modeli aynı değeri aynı adresten alır. Veriyi gönderen makinenin, onu kimin kullandığını bilmesi gerekmez.",
        ],
      },
      {
        title: "Unified Namespace ne değildir?",
        blocks: [
          {
            list: [
              "**Bir ürün değildir.** Satın alınıp kurulan tek bir yazılım değil, bir mimari yaklaşımdır.",
              "**Yalnızca bir MQTT sunucusu değildir.** Ortak adlandırma ve veri sahipliği yoksa dağınıklık sadece yer değiştirir.",
              "**Geçmiş veri deposu değildir.** Güncel durumu gösterir. Geçmiş için ayrı bir veritabanı gerekir.",
              "**Makine kontrolünün yerini almaz.** Anlık kontrol ve güvenlik işlevleri PLC'de ve güvenlik donanımında kalmalıdır.",
            ],
          },
        ],
      },
      {
        title: "Uygulamadan sonuçlar",
        blocks: [
          "Aralık 2024'te Manisa'da bir kongrede sunduğumuz çalışmada, PLC verilerini MQTT ve OPC UA kullanarak Node.js tabanlı bir merkezde topladık. [Bildiri özetinde](/publications/unified-namespace-mqtt-opc-ua-2024) paylaştığımız sonuçlar şöyleydi:",
          {
            list: [
              "Veri çekme süresi 126 ms düzeyine indi.",
              "Projenin kapsadığı üretim süreçlerinde operasyonel verimlilik %19 arttı.",
            ],
          },
          "Altyapı SAP, MES ve saha ekipmanlarını birleştiriyor. Veri güvenilirliği %14 yükseldi, müşterilerin veri isteklerine yanıt süresi %90 iyileşti. Bugün altyapıda 300'den fazla veri kanalı ve veritabanı bağlantısı var.",
          {
            figures: [
              { metric: "%19", label: "Operasyonel verimlilik artışı" },
              { metric: "%14", label: "Veri güvenilirliğinde artış" },
              { metric: "%90", label: "Veri isteklerine yanıt süresinde iyileşme" },
              { metric: "300+", label: "Veri kanalı ve veritabanı bağlantısı" },
            ],
          },
          "Bu rakamlar belirli bir çalışmaya aittir. Sonuç, başlangıçtaki duruma göre her tesiste farklı olur.",
        ],
      },
      {
        title: "Uygulamada öne çıkan üç konu",
        blocks: [
          "**Tek protokol yetmez.** Projede OPC UA ve MQTT'nin yanında Kafka, Profinet, EtherNet/IP ve CC-Link ile çalışan sistemler de vardı. Farklı yaştaki makinelerin bulunduğu bir tesiste bu çeşitlilik baştan hesaba katılmalıdır.",
          "**Ağ güvenliği projenin parçasıdır.** Makineleri ortak bir yapıya bağlamak, ağı da yeniden düşünmeyi gerektirir. OT ağını ISA-95/Purdue modeli ve IEC 62443 ile uyumlu biçimde, VLAN'lar ve endüstriyel güvenlik duvarlarıyla bölümlendirdik.",
          "**Kapsam adım adım büyür.** Tesisteki her makinenin ilk günden bağlı olması gerekmez. 2026'da 36 yeni üretim hattı ve makineyi altyapıya ekledik; bağlı makinelerin oranı yaklaşık %26'ya ulaştı. Altyapı, tüm makineler bağlanmadan da değer üretir.",
        ],
      },
      {
        title: "Ne zaman gerekli değildir?",
        blocks: [
          "Tesisinizde iki veya üç sistem varsa ve yakında yenileri eklenmeyecekse, doğrudan bağlantı daha basit ve yeterli olabilir. UNS; sistem sayısı arttığında, aynı veriyi birden çok departman kullandığında ve her yeni bağlantı ayrı bir projeye dönüştüğünde değer kazanır.",
        ],
      },
      {
        title: "Nereden başlanır?",
        blocks: [
          {
            steps: [
              "**Bir ihtiyaç seçin.** \"Tüm veriyi toplayalım\" bir hedef değildir. \"Presteki sapmayı aynı vardiyada görelim\" bir hedeftir.",
              "**Adlandırma yapısını belirleyin.** Tesis, hat, makine ve ölçüm sırasını üretim, bakım ve bilgi işlem ekipleriyle birlikte kararlaştırın.",
              "**Tek bir hatla başlayın.** Birkaç makineyi bağlayıp değerleri sahadaki göstergelerle karşılaştırın.",
              "**Ağı baştan bölümlendirin.** Üretim ağı ile ofis ağını ayırın; ISA-95/Purdue modeli ve IEC 62443 bunun için iyi bir çerçeve sunar.",
              "**Sonucu ölçün, sonra yaygınlaştırın.** Hedefine ulaşan yapıyı diğer hatlara taşıyın.",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "Mevcut SCADA veya MES değiştirilmeli mi?", answer: "Hayır. Unified Namespace bu sistemlerin yerini almaz, aralarındaki veri alışverişini düzenler." },
      { question: "MQTT mi, OPC UA mı kullanılmalı?", answer: "Çoğu zaman ikisi birlikte kullanılır. OPC UA makineden veri okumada, MQTT ise veriyi çok sayıda sisteme dağıtmada güçlüdür." },
      { question: "Bulut zorunlu mu?", answer: "Hayır. Merkez, tesis içindeki bir sunucuda çalışabilir. Bulut, ihtiyaç olduğunda eklenir." },
    ],
  },
];

export function articlePath(article: Article) {
  return `${articleList.path}/${article.slug}`;
}

export function articleAt(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  return articles.find((article) => articlePath(article) === path) ?? null;
}
