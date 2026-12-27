// Tables of the articles that a scene shows as well, row by row

/** Ways to connect a machine */
export const connectionMethods = {
  en: {
    head: ["State of the machine", "Suitable method", "Change to the PLC program"],
    rows: [
      ["Supports OPC UA", "Direct connection", "Usually settings only"],
      ["Ethernet, but no OPC UA", "OPC server or gateway", "Mostly not needed"],
      ["Serial port only", "Gateway from serial to Ethernet", "Sometimes needed"],
      ["No communication port", "Additional input module or external sensor", "Not needed"],
      ["Control system at the end of its life", "Renewal of the panel and the PLC", "Rewritten"],
    ],
  },
  tr: {
    head: ["Makinenin durumu", "Uygun yöntem", "PLC programına müdahale"],
    rows: [
      ["OPC UA desteği var", "Doğrudan bağlantı", "Genellikle yalnızca ayar"],
      ["Ethernet var, OPC UA yok", "OPC sunucusu veya ağ geçidi", "Çoğunlukla gerekmez"],
      ["Yalnızca seri port var", "Seri haberleşmeyi Ethernet'e çeviren ağ geçidi", "Bazen gerekir"],
      ["Haberleşme çıkışı yok", "Ek giriş modülü veya harici sensör", "Gerekmez"],
      ["Kontrol sistemi ömrünü doldurmuş", "Panonun ve PLC'nin yenilenmesi", "Yeniden yazılır"],
    ],
  },
};

/** The levels of the Purdue model, from the top down */
export const purdueLevels = {
  en: {
    head: ["Level", "What does it contain?", "Examples"],
    rows: [
      ["4-5", "Enterprise systems", "ERP, e-mail, office computers"],
      ["3.5 (DMZ)", "Buffer zone", "Data transfer server, remote access"],
      ["3", "Site operations", "MES, historian"],
      ["2", "Monitoring and supervision", "SCADA, HMI"],
      ["1", "Control", "PLC"],
      ["0", "Physical process", "Sensor, motor, valve"],
    ],
  },
  tr: {
    head: ["Seviye", "İçinde ne var?", "Örnek"],
    rows: [
      ["4-5", "Kurumsal sistemler", "ERP, e-posta, ofis bilgisayarları"],
      ["3,5 (DMZ)", "Tampon bölge", "Veri aktarım sunucusu, uzaktan erişim"],
      ["3", "Tesis operasyonları", "MES, historian"],
      ["2", "İzleme ve denetim", "SCADA, HMI"],
      ["1", "Kontrol", "PLC"],
      ["0", "Fiziksel süreç", "Sensör, motor, vana"],
    ],
  },
};
