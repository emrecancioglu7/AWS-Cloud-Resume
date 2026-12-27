import type { ServiceSceneName } from "../scenes/text.ts";

// Articles (/tr/yazilar/<slug>), in Turkish only so far; texts approved by the owner. Facts about projects come
// only from the resume and the publications. In the texts **bold** and [links](/address) work, nothing else.
export type ArticleBlock = string | { list: readonly string[] } | { steps: readonly string[] } | { code: string } | { head: readonly string[]; rows: readonly (readonly string[])[] };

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

export const articles: readonly Article[] = [
  {
    slug: "unified-namespace-nedir",
    title: "Unified Namespace nedir? Klasik SCADA/MES entegrasyonundan farkı",
    seoTitle: "Unified Namespace Nedir? Klasik Entegrasyondan Farkı",
    description: "Unified Namespace (UNS), tesisin güncel verilerini ortak bir adlandırmayla tek merkezde toplar. Klasik SCADA/MES entegrasyonundan farkı ve ilk adımlar.",
    published: "2026-12-27",
    updated: "2026-12-27",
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
          "Benim çalıştığım sahada sorun daha temel bir yerdeydi. Makine verileri, test sonuçları ve kalite uyarıları ortak bir ekranda izlenemiyordu ve saha iş akışları manuel yürütülüyordu. Bu nedenle raporlama uzun sürüyordu. Bir müşteri tek bir ürünün geçmişini sorduğunda, yanıt farklı kaynaklardan elle derleniyordu.",
        ],
      },
      {
        title: "Klasik entegrasyon neden zorlaşır?",
        blocks: [
          "Noktadan noktaya bağlantı, iki sistem için en hızlı çözümdür. Sorun, sistem sayısı arttıkça başlar. On sistemin her biri diğerleriyle konuşacaksa 45 ayrı bağlantı gerekebilir. Ortak bir merkezde ise on bağlantı yeterlidir.",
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
          "**1. Makine verisi alınır.** PLC ve SCADA verileri çoğunlukla OPC UA ile okunur. Bu protokolü desteklemeyen eski makineler için bir ağ geçidi kullanılabilir.",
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
