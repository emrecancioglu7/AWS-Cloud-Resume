import type { ArticleTexts } from "./articleTexts.ts";
import { connectionMethods, purdueLevels } from "./articleTables.ts";

// The articles in Turkish; see articleTexts.ts. Both languages have the same sections and blocks.
export const tr: ArticleTexts = {
  scadaMesErp: {
    intro: [
      "**SCADA makinelerin ve prosesin o anki durumunu izleyip kumanda eder, MES iş emirlerinin sahada nasıl yürütüldüğünü yönetir, ERP ise sipariş, stok, satın alma ve maliyet gibi işletme süreçlerini yürütür.** Üçü birbirinin rakibi değildir; aynı üretime farklı zaman aralıklarından bakar. Bu nedenle asıl soru çoğu zaman hangisinin seçileceği değil, hangi verinin hangi sisteme ait olduğudur.",
    ],
    sections: [
      {
        title: "Üç sistemin karşılaştırması",
        blocks: [
          {
            head: ["Konu","SCADA","MES","ERP"],
            rows: [
              ["Temel soru","Makine şu anda ne yapıyor?","Hangi iş emri, nerede, nasıl üretiliyor?","Ne, ne zaman, hangi maliyetle üretilecek?"],
              ["Zaman aralığı","Saniyeler ve dakikalar","Dakikalar, vardiyalar, günler","Günler, haftalar, aylar"],
              ["Tipik veri","Sıcaklık, basınç, alarm, çalışma durumu","İş emri adımı, parti, sağlam ve hurda adedi","Sipariş, stok, satın alma, maliyet"],
              ["Başlıca kullanıcı","Operatör, bakım ekibi","Üretim ve kalite ekipleri","Planlama, satın alma, finans"],
              ["Durursa ilk etkisi","Proses ekrandan izlenemez","İş emri ve parti takibi aksar","Yeni sipariş ve stok işlemleri aksar"],
            ],
          },
          "Zaman aralıkları genel bir çerçevedir, kesin sınır değildir. Ürünlerin kapsamı da değişir: bazı SCADA yazılımları raporlama, bazı ERP yazılımları üretim takibi modülü sunar.",
          { scene: "questions", caption: "Bir soru seçin: yanıtı hangi sistemde aramalısınız?" },
        ],
      },
      {
        title: "ISA-95 bu ayrımı nasıl yapar?",
        blocks: [
          "ISA-95 (uluslararası adıyla IEC 62264), işletme sistemleri ile üretim sistemleri arasındaki bilgi alışverişini tanımlayan standart ailesidir. İşlevleri seviyelere ayırır:",
          {
            list: [
              "**Seviye 0-1:** Fiziksel proses ile onu ölçen ve etkileyen sensörler, vanalar ve sürücüler.",
              "**Seviye 2:** Prosesin izlenmesi ve kontrolü. PLC ve DCS bu seviyededir.",
              "**Seviye 3:** Üretim operasyonlarının yönetimi. MES'in yeri burasıdır.",
              "**Seviye 4:** İş planlama ve lojistik. ERP bu seviyede çalışır.",
            ],
          },
          "SCADA'nın yeri kaynağa göre değişir. Birçok şemada Seviye 2'de gösterilir, ISA'nın kendi özetinde ise MES ile birlikte Seviye 3'te anılır. Bu bir çelişki değildir: seviyeler ürünleri değil, işlevleri sınıflandırır. Aynı yazılım iki seviyede birden görev alabilir.",
        ],
      },
      {
        title: "Örnek: bir iş emrinin yolculuğu",
        blocks: [
          "Rakamlar örnek amaçlıdır. Müşteri 1.000 adet ürün istemiştir.",
          {
            steps: [
              "**ERP** siparişten 1.000 adetlik bir iş emri oluşturur ve MES'e gönderir.",
              "**MES** emri uygun hatta ve vardiyaya atar, doğru reçeteyi ve ham madde partisini belirler.",
              "**PLC** makineyi çalıştırır; **SCADA** değerleri ve alarmları gösterir. Sayaç gün sonunda 1.040 çevrim gösterir.",
              "**MES** bu çevrimleri anlamlandırır: 1.000 sağlam ürün, 25 hurda ve ayar sırasında ürün çıkmayan 15 boş çevrim.",
              "**ERP** sonucu alır: stoğa 1.000 adet girer, ham madde tüketimi 1.025 adet üzerinden hesaplanır.",
            ],
          },
          "Üç ekranda üç farklı rakam vardır: 1.040, 1.025 ve 1.000. Üçü de doğrudur, çünkü her biri başka bir soruyu yanıtlar. Toplantılarda \"hangi rakam doğru?\" tartışması çoğu zaman bu fark tanımlanmadığı için çıkar.",
          { scene: "orderflow", caption: "Örnek gösterim: iş emri aşağıya iner, sonuç yukarıya döner. MES'i devreden çıkarın ve hangi bilginin kaybolduğunu görün." },
        ],
      },
      {
        title: "Hangi veri hangi sisteme ait olmalı?",
        blocks: [
          "Entegrasyonda en önemli karar bağlantının teknolojisi değil, verinin sahibidir. Her bilginin tek bir ana kaynağı olmalı, diğer sistemler onu oradan okumalıdır. Yaygın bir paylaşım şöyledir:",
          {
            list: [
              "**ERP:** müşteri siparişi, ürün ağacı, stok değeri, maliyet.",
              "**MES:** iş emrinin sahadaki durumu, parti ve seri numarası geçmişi, duruş nedeni, kalite sonucu.",
              "**SCADA:** anlık proses değerleri, alarmlar, operatör kumandaları.",
            ],
          },
          "Her sıcaklık değerini ERP'ye göndermek gerekmez. ERP'ye özet gider, ayrıntı alt katmanda kalır ve ortak bir parti numarasıyla bulunabilir. Hızlı kontrol ve güvenlik işlevleri ise PLC'de ve güvenlik donanımında kalmalıdır.",
          "Sistem sayısı arttıkça tek tek bağlantı kurmak zorlaşır. Bu durumda [Unified Namespace](/tr/yazilar/unified-namespace-nedir) yaklaşımı üç sistemi ortak bir veri yapısında buluşturur.",
        ],
      },
      {
        title: "Uygulamadan örnekler",
        blocks: [
          "**SCADA katmanında izlenebilirlik.** Karıştırma tankları için geliştirdiğim PLC-SCADA yazılımı izlenebilirlik sağladı, raporlama ve kalite süreçlerini dijitalleştirdi.",
          "**Saha, MES ve ERP verisinin birleştirilmesi.** Hava kaçağını bulmak için kompresör basıncını, MES'teki anlık üretimi ve SAP'deki üretim teyitlerini birleştiren bir algoritma geliştirdim. Ayrıntısı [kestirimci bakım verileri yazısındadır](/tr/yazilar/kestirimci-bakim-veri).",
        ],
      },
      {
        title: "Hangisiyle başlanır?",
        blocks: [
          {
            steps: [
              "**Yanıtlayamadığınız soruyu yazın.** \"Makine neden durdu?\" ile \"Bu sipariş kâr etti mi?\" farklı sistemlere götürür.",
              "**Mevcut sistemlerin kapsamını çıkarın.** İhtiyacınız olan modül elinizdeki yazılımda bulunabilir.",
              "**Elle taşınan verileri işaretleyin.** Kağıda veya tabloya yazılıp başka bir sisteme girilen her değer, eksik bir bağlantıyı gösterir.",
              "**Veri sahiplerini belirleyin.** Üretim, kalite, planlama ve bilgi işlem ekipleri her bilginin ana kaynağında anlaşsın.",
              "**Tek hat ve tek akışla deneyin.** İyi bir ilk adım, iş emrinin sahaya inmesi ve üretilen adedin geri dönmesidir.",
              "**Ağ geçişlerini denetleyin.** Ofis ve üretim sistemleri bağlanırken [OT ağı bölümlendirilmelidir](/tr/yazilar/ot-ag-bolumlendirme).",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "SCADA varsa MES'e gerek var mı?", answer: "İhtiyaca bağlıdır. Amaç makineyi izlemek ve alarmları görmekse SCADA yeterli olabilir. İş emri, parti geçmişi, operatör ve kalite kaydı birlikte izlenecekse MES işlevlerine ihtiyaç vardır." },
      { question: "ERP, MES'in yerini tutabilir mi?", answer: "Üretim adımları az ve basitse ERP'nin üretim modülü yeterli olabilir. Makineden anlık veri, ayrıntılı sıralama veya parça bazında izlenebilirlik gerekiyorsa çoğu zaman ayrı bir MES katmanı daha uygundur." },
      { question: "PLC ile SCADA arasındaki fark nedir?", answer: "PLC, makineyi doğrudan kontrol eden cihazdır ve programını sürekli yineler. SCADA ise bir veya daha çok PLC'den gelen veriyi toplayan, gösteren ve operatörün komut vermesini sağlayan yazılım katmanıdır." },
      { question: "MES ile MOM aynı şey midir?", answer: "Tam olarak değil. MOM (üretim operasyonları yönetimi), ISA-95'in Seviye 3 işlevlerine verdiği genel addır ve üretimin yanında bakım, kalite ve stok hareketlerini de kapsar. MES bu işlevlerin tamamını veya bir bölümünü yerine getiren yazılımdır." },
    ],
  },
  mqttOpcUa: {
    intro: [
      "**Makineden veri okumak ve makineye değer yazmak için OPC UA, aynı veriyi çok sayıda sisteme dağıtmak için MQTT daha uygundur.** Büyüyen tesislerde çoğu zaman ikisi birlikte kullanılır. Çünkü ikisi aynı işi yapmaz: MQTT mesajın nasıl taşınacağını, OPC UA ise buna ek olarak verinin ne anlama geldiğini tanımlar.",
    ],
    sections: [
      {
        title: "Temel fark: taşımak ve anlatmak",
        blocks: [
          "**MQTT hafif bir mesajlaşma protokolüdür.** Gönderen, mesajı bir konu adıyla sunucuya (broker) yayınlar. O konuya abone olan herkes mesajı alır. Protokol, mesajın içeriğiyle ilgilenmez: `71.8` de taşınır, bir fotoğraf da.",
          "**OPC UA hem haberleşme hem de veri modelidir.** Makinedeki sunucu; değeri, veri tipini, zaman bilgisini ve kalite durumunu birlikte verir. Alarmlar, geçmiş veriler ve çağrılabilen işlevler de aynı yapıda tanımlanabilir. Hangilerinin bulunduğu, cihazın neyi desteklediğine bağlıdır.",
          { scene: "payload", caption: "Örnek gösterim: aynı sıcaklık değeri iki yoldan gelir. MQTT mesajının biçimini değiştirip alıcının ne anladığını görün." },
        ],
      },
      {
        title: "İki teknolojinin karşılaştırması",
        blocks: [
          {
            head: ["Konu","OPC UA (istemci-sunucu)","MQTT"],
            rows: [
              ["Çalışma biçimi","İstemci, makinedeki sunucuya bağlanır","Herkes ortadaki sunucuya (broker) bağlanır"],
              ["Verinin anlamı","Tip, zaman ve kalite standartta tanımlıdır","Biçimi siz belirlersiniz"],
              ["Makineye değer yazma","Standart bir işlevdir","Ek kurallar tanımlamak gerekir"],
              ["Alarm ve geçmiş veri","Standartta yeri vardır","Ayrı bir çözüm gerekir"],
              ["Çok sayıda alıcı","Her istemci ayrı bir oturum açar","Kaynak bir kez yayınlar"],
              ["En uygun olduğu yer","Makine ile ilk yazılım katmanı arası","Bu katman ile diğer sistemler arası"],
            ],
          },
          "OPC UA'nın yayınla-abone ol modeli de vardır (PubSub) ve MQTT üzerinden çalışabilir. Tablo, sahada en sık karşılaşılan istemci-sunucu kullanımını anlatır.",
        ],
      },
      {
        title: "Alıcı sayısı artınca ne olur?",
        blocks: [
          "Bir makinenin verisini tek bir SCADA okuyorsa doğrudan OPC UA bağlantısı yeterlidir. Bakım ekranı, MES, raporlama ve yapay zeka modeli de aynı veriyi istediğinde makine her birine ayrı ayrı hizmet vermek zorunda kalır. PLC'lerin aynı anda açabildiği oturum sayısı ise sınırlıdır.",
          "MQTT'de makine tarafındaki yük alıcı sayısıyla artmaz. Değer bir kez yayınlanır, dağıtımı merkezdeki sunucu yapar.",
          { scene: "readers", caption: "Veriyi kullanan sistem sayısını değiştirin: makineye açılan bağlantı sayısı iki yapıda nasıl değişiyor?" },
        ],
      },
      {
        title: "Hangisini ne zaman seçmelisiniz?",
        blocks: [
          {
            list: [
              "**Yalnızca OPC UA:** Az sayıda sistem makineyi okuyorsa, makineye reçete veya ayar değeri yazılacaksa ya da alarm ve kalite bilgisi önemliyse.",
              "**Yalnızca MQTT:** Sensörler ve küçük cihazlar doğrudan MQTT ile yayın yapabiliyorsa veya bağlantı zayıf ve kesintiliyse.",
              "**İkisi birlikte:** Farklı makineler ve veriyi kullanan çok sayıda sistem varsa. Ağ geçidi makineyi OPC UA ile okur, değeri adı ve birimiyle MQTT üzerinden yayınlar.",
            ],
          },
          "Üçüncü yapı, [Unified Namespace yaklaşımının](/tr/yazilar/unified-namespace-nedir) da temelidir. Hızlı kontrol ve güvenlik işlevleri ise her üç durumda da PLC'de ve güvenlik donanımında kalmalıdır.",
        ],
      },
      {
        title: "Uygulamadan örnekler",
        blocks: [
          "**İki protokol, tek yapı.** Aralık 2024'te Manisa'daki bir kongrede sunduğumuz [bildiride](/publications/unified-namespace-mqtt-opc-ua-2024), PLC verilerini MQTT ve OPC UA kullanarak Node.js tabanlı merkezi bir yapıda topladık.",
          "**OPC UA'nın yeterli olduğu yer.** [Kestirimci bakım projesinde](/tr/projeler/kestirimci-bakim) ölçüm sisteminin ürettiği sağlık skorları platforma OPC UA üzerinden aktarılır.",
        ],
      },
      {
        title: "Nasıl başlanır?",
        blocks: [
          {
            steps: [
              "**Kaynakları listeleyin.** Hangi makinede OPC UA sunucusu var, hangisinde yok? Yoksa [eski PLC'ler için ağ geçidi](/tr/yazilar/eski-plc-veri-toplama) kullanılabilir.",
              "**Alıcıları sayın.** Veriyi bugün kaç sistem kullanıyor, iki yıl içinde kaç sistem kullanacak?",
              "**Tek makineyle deneyin.** Birkaç değeri OPC UA ile okuyun ve sahadaki göstergeyle karşılaştırın.",
              "**Mesaj biçimini yazılı hale getirin.** MQTT kullanacaksanız konu adlarını ve değer, birim, zaman, kalite alanlarını baştan belirleyin.",
              "**Güvenliği ilk günden kurun.** OPC UA'da imzalı ve şifreli modu seçin, sertifikaları yönetin. MQTT'de TLS kullanın, her istemciye yalnızca ihtiyaç duyduğu konular için yetki verin.",
              "**Kopma durumunu sınayın.** Ağ kablosunu planlı bir denemede çıkarın. Ekranlar verinin eskidiğini gösteriyor mu?",
            ],
          },
        ],
      },
      {
        title: "Sık yapılan hatalar",
        blocks: [
          {
            list: [
              "**MQTT'yi veri standardı sanmak.** Ortak bir biçim yoksa her cihaz kendi dilinde yayın yapar ve düzensizlik yalnızca yer değiştirir.",
              "**Saklanan mesajı güncel sanmak.** MQTT sunucusu, istenirse son mesajı saklar ve yeni aboneye hemen gönderir. Mesajda zaman bilgisi yoksa saatler önceki değer yeni gibi görünür.",
              "**Teslim düzeyini uçtan uca güvence saymak.** MQTT'deki QoS, istemci ile sunucu arasındaki teslimi tanımlar. Verinin raporlama veritabanına yazıldığını garanti etmez.",
              "**OPC UA'yı güvenliksiz modda bırakmak.** Deneme sırasında kapatılan güvenlik ayarı çoğu zaman öyle unutulur.",
              "**Üretim ağını doğrudan açmak.** Hangi protokol seçilirse seçilsin [ağ bölümlendirilmelidir](/tr/yazilar/ot-ag-bolumlendirme).",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "MQTT, OPC UA'dan daha mı hızlıdır?", answer: "Tek bir cevabı yoktur. MQTT mesajının ek yükü küçüktür, ancak toplam süreyi çoğu zaman PLC'nin okunma sıklığı, ağ ve veriyi işleyen yazılım belirler. Karar vermeden önce kendi makinenizde ölçün." },
      { question: "OPC UA ve MQTT aynı bağlantıda kullanılabilir mi?", answer: "Evet. OPC UA standardının PubSub bölümü, OPC UA mesajlarının MQTT üzerinden taşınmasını tanımlar. Kullanmadan önce hem cihazınızın hem de alıcı yazılımın bunu desteklediğini doğrulayın." },
      { question: "Sparkplug nedir, gerekli midir?", answer: "Sparkplug; MQTT için ortak konu yapısı, mesaj biçimi ve bağlantı durumu kuralları tanımlar. 3.0 sürümü ISO/IEC 20237:2023 olarak yayımlanmıştır. Zorunlu değildir, ancak farklı üreticilerin cihazlarını bağlarken kendi biçiminizi tasarlama işini azaltır." },
      { question: "MQTT için bulut gerekir mi?", answer: "Hayır. MQTT sunucusu tesis içindeki bir bilgisayarda çalışabilir. Bulut bağlantısı daha sonra, ihtiyaç olduğunda eklenebilir." },
    ],
  },
  oee: {
    intro: [
      "**OEE (toplam ekipman etkinliği), planlanan üretim süresinin ne kadarının gerçekten sağlam ürüne dönüştüğünü gösteren orandır.** Kullanılabilirlik, performans ve kalite oranlarının çarpımıyla bulunur. %100 OEE; makinenin planlanan sürede hiç durmadığı, ideal hızında çalıştığı ve hiç hatalı ürün vermediği anlamına gelir.",
    ],
    sections: [
      {
        title: "OEE'nin üç bileşeni",
        blocks: [
          {
            head: ["Bileşen", "Sorduğu soru", "Hesabı"],
            rows: [
              ["Kullanılabilirlik", "Makine planlanan sürede çalıştı mı?", "Çalışma süresi / planlanan üretim süresi"],
              ["Performans", "Çalışırken ideal hızında mıydı?", "İdeal çevrim süresi × toplam adet / çalışma süresi"],
              ["Kalite", "Üretilenlerin ne kadarı ilk seferde sağlamdı?", "Sağlam adet / toplam adet"],
            ],
          },
          "Üç oranın ayrı ayrı izlenmesi, tek bir OEE rakamından daha yararlıdır. Aynı %70 değeri, bir hatta uzun duruşlardan, başka bir hatta yavaş çalışmadan kaynaklanabilir. İkisinin çözümü farklıdır.",
          { scene: "lines", caption: "Temsilî örnek: iki hattın OEE değeri aynı, kaybın nedeni farklı." },
        ],
      },
      {
        title: "Örnek: bir vardiyanın OEE hesabı",
        blocks: [
          "Rakamlar örnek amaçlıdır. Vardiya 480 dakika, planlı mola 30 dakikadır. Makine 60 dakika durmuş, 351 adet üretmiş, bunların 344'ü sağlam çıkmıştır. İdeal çevrim süresi adet başına 1 dakikadır.",
          {
            steps: [
              "**Planlanan üretim süresi:** 480 − 30 = 450 dakika.",
              "**Kullanılabilirlik:** (450 − 60) / 450 = %86,7.",
              "**Performans:** 1 × 351 / 390 = %90.",
              "**Kalite:** 344 / 351 = %98.",
              "**OEE:** 0,867 × 0,90 × 0,98 = yaklaşık %76,4.",
            ],
          },
          "Sonucu kısa yoldan kontrol edebilirsiniz: sağlam adet × ideal çevrim süresi / planlanan üretim süresi. 344 × 1 / 450 de %76,4 verir. İki sonuç tutmuyorsa verilerden biri yanlıştır.",
          { scene: "calculator", caption: "Örnekteki değerleri değiştirin, OEE yeniden hesaplansın." },
        ],
      },
      {
        title: "Hangi veriler gerekir?",
        blocks: [
          "OEE için yüzlerce sinyale ihtiyaç yoktur. Çoğu makinede şu dört bilgi yeterlidir:",
          {
            list: [
              "**Çalışma durumu:** çalışıyor, durdu veya arızada. Çoğunlukla PLC'den alınır.",
              "**Toplam ve sağlam adet:** sayaçtan, test istasyonundan veya MES'ten gelir.",
              "**Planlanan süre:** vardiya planı, molalar ve planlı bakım. Genellikle MES veya ERP'dedir.",
              "**İdeal çevrim süresi:** her ürün için ayrı tanımlanır.",
            ],
          },
          "Makineniz eskiyse bu sinyalleri nasıl alacağınızı [eski PLC'lerden veri toplama yazısında](/tr/yazilar/eski-plc-veri-toplama) adım adım anlattım.",
        ],
      },
      {
        title: "Duruş nedeni neden ayrı bir konudur?",
        blocks: [
          "PLC makinenin durduğunu bilir, ancak neden durduğunu her zaman bilmez. Arıza kodu olan duruşlar kendiliğinden sınıflandırılabilir. Malzeme bekleme, ayar veya operatör eksikliği gibi nedenleri ise çoğu zaman birinin girmesi gerekir.",
          "Bu girişi kolay tutun: operatör ekranında 6-8 seçenek, yirmi kodluk bir listeden daha doğru veri üretir. \"Diğer\" seçeneği en çok kullanılan neden olmuşsa liste sahaya uymuyordur.",
        ],
      },
      {
        title: "Sık yapılan hatalar",
        blocks: [
          {
            list: [
              "**İdeal çevrim süresini gevşek tanımlamak.** Süre olduğundan uzun yazılırsa makine hızlı görünür. Performans %100'ün üzerine çıkıyorsa tanımlanan süre büyük olasılıkla yanlıştır.",
              "**Planlı duruş kapsamını genişletmek.** Ürün değişimini plana saymak OEE'yi yükseltir, ama kaybı gizler. Kuralı bir kez belirleyin ve değiştirmeyin.",
              "**Kısa duruşları görmemek.** Birkaç saniyelik duruşlar elle tutulan kayıtlara girmez, performans kaybı gibi görünür. Makine verisi bunları ortaya çıkarır.",
              "**Makinelerin ortalamasını almak.** Farklı süre çalışan makinelerin OEE'si doğrudan ortalanmaz. Süreler ve adetler toplanıp yeniden hesaplanmalıdır.",
              "**OEE'yi kişi değerlendirmesine çevirmek.** Rakam baskı aracına dönüşürse veri kalitesi düşer.",
            ],
          },
        ],
      },
      {
        title: "İyi bir OEE değeri kaçtır?",
        blocks: [
          "Sıkça anılan %85 hedefi her tesise uygun değildir. Ürün çeşidi çok olan bir hat ile tek ürün çalışan bir hat aynı ölçüyle değerlendirilemez. Daha sağlıklı olan, aynı hattı aynı kurallarla kendi geçmişiyle karşılaştırmaktır.",
        ],
      },
      {
        title: "Nereden başlanır?",
        blocks: [
          {
            steps: [
              "**Tek bir makine seçin.** Tercihen hattın hızını belirleyen darboğaz makineyi.",
              "**Tanımları yazılı hale getirin.** Planlı duruş, ideal çevrim süresi ve sağlam ürün tanımında üretim, bakım ve kalite ekipleri anlaşsın.",
              "**İki hafta yalnızca izleyin.** Elle tutulan kayıtla makine verisini karşılaştırın.",
              "**En büyük kaybı seçin.** Üç bileşenden en düşük olana odaklanın.",
              "**Sonucu ölçün, sonra diğer makinelere geçin.**",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "OEE için MES şart mı?", answer: "Hayır. Tek bir makinede PLC verisi ve basit bir tablo yeterli olabilir. Makine ve ürün sayısı arttığında vardiya planını ve ürün bilgisini MES veya ERP'den almak gerekir." },
      { question: "OEE ile TEEP arasındaki fark nedir?", answer: "OEE planlanan üretim süresini, TEEP takvimdeki sürenin tamamını temel alır. TEEP, ek vardiya gibi kapasite kararlarında yararlıdır." },
      { question: "OEE yükseldiğinde üretim de artar mı?", answer: "Yalnızca darboğaz makinede artar. Diğer makinelerde yükselen OEE, ara stok birikmesine yol açabilir." },
    ],
  },
  segmentation: {
    intro: [
      "**OT ağını bölümlendirmek, üretim ağını daha küçük bölgelere ayırmak ve bölgeler arasında yalnızca tanımlı bağlantılara izin vermektir.** Amaç, bir bilgisayardaki sorunun bütün tesise yayılmasını önlemektir. Purdue modeli bölgelerin nasıl katmanlandırılacağını, IEC 62443 ise bu bölgelerin nasıl korunacağını tanımlar.",
    ],
    sections: [
      {
        title: "Düz ağ neden risklidir?",
        blocks: [
          "Düz ağda ofis bilgisayarı, kamera, SCADA sunucusu ve PLC aynı ağdadır. Kurulumu kolaydır, ancak aralarında denetim noktası yoktur. Zararlı bir yazılım tek bir bilgisayardan bütün makinelere ulaşabilir. Risk yalnızca saldırı da değildir: yanlış verilmiş bir IP adresi veya arızalı bir cihaz da üretimi etkileyebilir.",
          { scene: "spread", caption: "Temsilî örnek: aynı zararlı yazılım, iki farklı ağ yapısı." },
        ],
      },
      {
        title: "Purdue modeli: hangi sistem nerede durur?",
        blocks: [
          purdueLevels.tr,
          "Model bir çizim kuralı değil, bir soru listesidir: Bu cihaz kiminle konuşmak zorunda? Cevabı olmayan her bağlantı kapatılmaya adaydır.",
          { scene: "links", caption: "Bir bağlantı seçin, hangi seviyelerden geçtiğini ve izin verilip verilmediğini görün." },
        ],
      },
      {
        title: "IEC 62443 ne ekler?",
        blocks: [
          "IEC 62443 iki kavramla çalışır. **Bölge (zone)**, güvenlik ihtiyacı benzer olan cihazların grubudur. **Geçit (conduit)**, bölgeler arasındaki denetlenen bağlantıdır. Standart ayrıca her bölge için risk değerlendirmesi yapılmasını ve hedef güvenlik seviyesi belirlenmesini ister.",
          "Böylece bütün tesise aynı önlemi uygulamak yerine, en kritik bölgeye en güçlü korumayı verirsiniz.",
        ],
      },
      {
        title: "Adım adım bölümlendirme",
        blocks: [
          {
            steps: [
              "**Envanter çıkarın.** Ağdaki her cihazı, IP adresini ve sorumlusunu listeleyin. Bilmediğiniz bir cihazı koruyamazsınız.",
              "**Trafiği izleyin.** Kural yazmadan önce kimin kiminle konuştuğunu kaydedin. Ay sonu raporu gibi seyrek bağlantılar için birkaç hafta gerekebilir.",
              "**Bölgeleri belirleyin.** Birlikte çalışan makineleri aynı üretim hücresinde toplayın.",
              "**IT ile OT arasına DMZ koyun.** Ofis ağı PLC'ye doğrudan ulaşmasın, veri alışverişi tampon bölgeden geçsin.",
              "**İzin listesiyle çalışın.** Güvenlik duvarında yalnızca tanımlı bağlantılara izin verin, kalanını engelleyin.",
              "**Hücre hücre geçiş yapın.** Değişikliği planlı duruşta yapın ve geri dönüş planını önceden hazırlayın.",
              "**Kurtarmayı deneyin.** Yedekten dönmeyi denemediyseniz yedeğinizin çalıştığını bilmiyorsunuz demektir.",
            ],
          },
        ],
      },
      {
        title: "VLAN tek başına yeterli mi?",
        blocks: [
          "Hayır. VLAN ağı mantıksal olarak ayırır, ancak VLAN'lar arasındaki trafik bir yönlendiriciden sınırsız geçiyorsa koruma sağlamaz. Ayrımı güvenliğe dönüştüren, aradaki güvenlik duvarı kurallarıdır.",
          "NAT için de benzer bir durum geçerlidir. Aynı IP adresleriyle teslim edilen makineleri tek ağda çalıştırmayı kolaylaştırır, ama tek başına bir güvenlik önlemi değildir.",
        ],
      },
      {
        title: "Uygulamadan notlar",
        blocks: [
          "Üç üretim tesisi olan bir yapıda OT ağ mimarisinin tasarım ve devreye alma sürecine liderlik ettim. ISA-95/Purdue modeli ve IEC 62443 ile uyumlu biçimde; VLAN bölümlendirmesi, NAT ve endüstriyel güvenlik duvarları üzerinde 80'den fazla yapılandırılmış siber güvenlik ve felaket kurtarma işlemi yürüttük.",
          "Bu çalışmanın iki hedefi vardı: veri güvenliği ve üretim sürekliliği. OT'de ikisi birbirinden ayrılmaz. Üretimi durduran bir güvenlik önlemi sahada kalıcı olmaz.",
          "Bölümlendirme veri paylaşımına da engel değildir. Makine verisi tanımlı geçitlerden ortak bir merkeze taşınabilir. Bu merkezin nasıl kurulduğunu [Unified Namespace yazısında](/tr/yazilar/unified-namespace-nedir) anlattım.",
        ],
      },
      {
        title: "Sık yapılan hatalar",
        blocks: [
          {
            list: [
              "**Geçici kuralları unutmak.** Devreye alma sırasında açılan \"her şeye izin ver\" kuralı yıllarca kalabilir. Her kurala bir sahip ve bitiş tarihi yazın.",
              "**Uzaktan erişimi denetimsiz bırakmak.** Makine üreticisinin modemi, güvenlik duvarını tamamen atlayabilir.",
              "**OT'yi ofis ağı gibi yönetmek.** Otomatik güncelleme veya ağ taraması, eski bir PLC'yi durdurabilir.",
              "**Kararı yalnızca bilgi işleme bırakmak.** Üretim ve bakım ekipleri katılmadan yazılan kurallar, ilk arızada devre dışı bırakılır.",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "Küçük bir tesiste de gerekli mi?", answer: "Evet, ancak kapsamı küçülebilir. Ofis ağı ile üretim ağını ayırmak ve uzaktan erişimi denetlemek iyi bir başlangıçtır." },
      { question: "Bölümlendirme için üretim durur mu?", answer: "Hazırlık ve izleme aşamaları üretimi durdurmadan yapılabilir. IP adresi veya bağlantı değişecekse planlı duruş gerekir." },
      { question: "Purdue modeli bulut ve IoT çağında geçerli mi?", answer: "Katmanlar artık daha esnek uygulanıyor, ancak temel ilke geçerliliğini koruyor: her bağlantının bir nedeni ve denetlendiği bir noktası olmalıdır." },
    ],
  },
  maintenance: {
    intro: [
      "**Kestirimci bakıma başlamak için büyük bir yapay zeka projesi gerekmez.** Arızası pahalı olan birkaç ekipman, bu arızanın önceden verdiği belirtiyi ölçen bir sensör ve düzenli tutulan bakım kayıtları yeterlidir. Dönen ekipmanlarda ilk tercih çoğu zaman titreşimdir. Yapay zeka modeli ise yeterli veri biriktikten sonra gündeme gelir.",
    ],
    sections: [
      {
        title: "Üç bakım yaklaşımı",
        blocks: [
          {
            head: ["Yaklaşım", "Ne zaman müdahale edilir?", "Uygun olduğu durum"],
            rows: [
              ["Arıza sonrası", "Parça bozulduğunda", "Ucuz, yedekli ve kritik olmayan ekipman"],
              ["Periyodik", "Belirli süre veya çalışma saatinde", "Aşınması zamanla düzenli ilerleyen parça"],
              ["Kestirimci", "Ölçüm bozulmaya işaret ettiğinde", "Arızası pahalı ve önceden belirti veren ekipman"],
            ],
          },
          { scene: "strategies", caption: "Temsilî örnek: aynı parçalar, üç farklı bakım yaklaşımı." },
          "Amaç bütün makineleri kestirimci bakıma geçirmek değildir. Üç yaklaşım aynı tesiste birlikte kullanılır.",
        ],
      },
      {
        title: "Hangi veri neyi gösterir?",
        blocks: [
          {
            list: [
              "**Titreşim:** motor, pompa, fan ve redüktörlerde rulman aşınması, dengesizlik ve eksen kaçıklığı.",
              "**Sıcaklık:** yağlama sorunu, aşırı yük veya gevşek elektrik bağlantısı.",
              "**Motor akımı:** mekanik zorlanma ve yük değişimi. Çoğu zaman sürücüden hazır alınır.",
              "**Basınç ve debi:** kaçak, tıkanma ve pompa verimindeki düşüş.",
              "**Çevrim süresi:** yavaşlayan bir silindir veya eksen. PLC'de zaten vardır.",
              "**Bakım kayıtları:** hangi parça, ne zaman ve neden değişti? En çok ihmal edilen veri budur.",
            ],
          },
          "Listedeki verilerin bir kısmı tesisinizde muhtemelen hazırdır. Yeni sensör almadan önce PLC'de ve sürücülerde ne olduğuna bakın.",
        ],
      },
      {
        title: "Adım adım başlangıç",
        blocks: [
          {
            steps: [
              "**Arıza geçmişine bakın.** Son bir yılda en çok duruşa yol açan ekipmanları sıralayın.",
              "**Belirti veren arızayı seçin.** Rulman haftalar öncesinden belirti verebilir. Aniden yanan bir elektronik kart çoğu zaman vermez.",
              "**Ölçüm noktasını belirleyin.** Sensörü rulmana yakın ve sağlam bir yüzeye yerleştirin.",
              "**Normali öğrenin.** Farklı hız, yük ve ürünlerde birkaç hafta ölçün. Normali bilmeden sapmayı tanıyamazsınız.",
              "**Basit bir eşikle başlayın.** İlk uyarı için eşik ve eğilim takibi genellikle yeterlidir. Titreşim değerlendirmesinde ISO 20816 serisi yol gösterir.",
              "**Uyarıyı işe bağlayın.** Uyarı kime gidecek, ne kadar sürede bakılacak? Bu yanıtlanmadıysa sistem yalnızca ekran üretir.",
              "**Sonucu kaydedin.** Parça söküldüğünde uyarının doğru olup olmadığını yazın. İleride kurulacak model bu kayıtlarla öğrenir.",
            ],
          },
          { scene: "threshold", caption: "Eşiği kaydırın: düşük eşik yanlış uyarı, yüksek eşik geç uyarı üretir. Değerler temsilîdir." },
        ],
      },
      {
        title: "Yapay zeka ne zaman gerekir?",
        blocks: [
          "Tek bir ölçüm ve belirgin bir sınır varsa eşik yeterlidir. Birden çok değişken birlikte anlam taşıyorsa veya normal değer ürüne göre değişiyorsa makine öğrenmesi yarar sağlar.",
          "En büyük engel çoğunlukla algoritma değil, arıza örneğinin azlığıdır. İyi bakılan bir makine yılda bir kez bile bozulmayabilir. Bu nedenle ilk model genellikle arıza türünü tahmin etmez, normalden sapmayı işaret eder.",
        ],
      },
      {
        title: "Uygulamadan örnekler",
        blocks: [
          "**Sağlık skoru.** Akü üretiminde, ölçüm sisteminin motor ve mil gibi noktalar için hesapladığı titreşim sağlık skorlarını OPC UA ile platformumuza aktardım ve bir makine haritasında gösterdim. Bakım ekibi ham grafik yerine normal, uyarı ve kritik renklerini görüyor. Skor makineyi durdurmaz, müdahale zamanına ekip karar verir. Ayrıntılar [proje sayfasında](/tr/projeler/kestirimci-bakim).",
          "**Farklı kaynakları birleştirmek.** Hava kaçağını bulmak için kompresör basıncını, MES'teki anlık üretimi ve SAP'deki üretim teyitlerini birleştiren bir algoritma geliştirdim. Basınç tek başına yeterli değildi, çünkü tüketimin üretimden mi yoksa kaçaktan mı geldiğini göstermiyordu. Erken müdahale, kompresörün enerji tüketimini azalttı.",
          "**Araştırmadan.** Proses hatalarını makine öğrenmesiyle sınıflandırdığımız bir çalışmada, bu alanda yaygın kullanılan Tennessee Eastman veri setinde %89,5 doğruluk elde ettik. Bu sonuç o veri setine aittir. Kendi sahanızda veri farklı olacağı için benzer bir oran baştan vaat edilmemelidir. Çalışmanın [özetini](/publications/fault-detection-poincare-ensemble-2021) inceleyebilirsiniz.",
        ],
      },
      {
        title: "Sık yapılan hatalar",
        blocks: [
          {
            list: [
              "**Önce sensör almak.** Hangi arızayı aradığınız belli değilse toplanan veri işe yaramaz.",
              "**Çalışma durumunu kaydetmemek.** Duran makinenin düşük titreşimi iyi haber değildir. Hız ve yük bilgisi ölçümün yanında bulunmalıdır.",
              "**Çok fazla uyarı üretmek.** Sık sık yanlış alarm veren sisteme bir süre sonra kimse bakmaz.",
              "**Bakım ekibini sona bırakmak.** Makinenin sesinden sorunu anlayan teknisyen, eşik belirlemede en değerli kaynaktır.",
            ],
          },
        ],
      },
    ],
    questions: [
      { question: "Ne kadar veri gerekir?", answer: "Eşik ve eğilim takibi için birkaç haftalık normal çalışma verisi çoğu zaman yeterlidir. Arıza türünü tahmin eden bir model için gerçek arıza örnekleri gerekir ve bu aylar veya yıllar alabilir." },
      { question: "Eski makinelerde uygulanabilir mi?", answer: "Evet. Titreşim ve sıcaklık sensörleri, PLC'ye dokunmadan dışarıdan takılabilir." },
      { question: "Kazanç nasıl ölçülür?", answer: "Önlenen duruş süresini, acil parça ve fazla mesai maliyetini kaydedin. Yanlış uyarı nedeniyle yapılan gereksiz müdahaleleri de hesaba katın." },
    ],
  },
  legacyPlc: {
    intro: [
      "**Eski bir PLC'den veri toplamak için çoğu zaman PLC'yi değiştirmek gerekmez.** Araya bir ağ geçidi veya OPC sunucusu konur. Bu katman makineyle kendi protokolünde konuşur, veriyi OPC UA veya MQTT ile üst sistemlere iletir. Haberleşme çıkışı hiç olmayan makinelerde ise sinyal, ek bir giriş modülü veya sensörle dışarıdan alınır.",
    ],
    sections: [
      {
        title: "Önce makineyi tanıyın",
        blocks: [
          "\"Eski PLC\" tek bir durum değildir. Doğru yöntem, makinenin bugün neyi desteklediğine bağlıdır.",
          connectionMethods.tr,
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
  uns: {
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
};
