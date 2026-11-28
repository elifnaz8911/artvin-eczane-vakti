// EczaneVakti - Eczane Çalışma Saatleri ve Ürün Stok Veri Seti
// Gün indeksleri: 0 = Pazar, 1 = Pazartesi, 2 = Salı, 3 = Çarşamba, 4 = Perşembe, 5 = Cuma, 6 = Cumartesi

window.ECZANE_DATA = {
  // Ürün kataloğu
  products: [
    {
      id: "parol-500",
      name: "Parol 500 mg 20 Tablet",
      brand: "Atabay",
      category: "Ağrı & Ateş",
      prescription: false,
      price: 78.5,
      unit: "Kutu",
      description: "Hafif ve orta şiddetli ağrılar ile ateşin semptomatik tedavisinde kullanılır."
    },
    {
      id: "nurofen-cold",
      name: "Nurofen Cold & Flu 24 Tablet",
      brand: "Reckitt",
      category: "Soğuk Algınlığı",
      prescription: false,
      price: 164.0,
      unit: "Kutu",
      description: "Burun tıkanıklığı, ateş ve vücut ağrılarının giderilmesine yardımcı olur."
    },
    {
      id: "majezik-100",
      name: "Majezik 100 mg 15 Film Tablet",
      brand: "Sanovel",
      category: "Ağrı & Ateş",
      prescription: true,
      price: 112.0,
      unit: "Kutu",
      description: "Reçete ile satılan antiinflamatuar ağrı kesici tablet."
    },
    {
      id: "otrivine-sprey",
      name: "Otrivine Doz Ayarlı Burun Spreyi",
      brand: "Haleon",
      category: "Soğuk Algınlığı",
      prescription: false,
      price: 145.0,
      unit: "Şişe",
      description: "Soğuk algınlığına bağlı burun tıkanıklığını hızla rahatlatır."
    },
    {
      id: "redoxon-c",
      name: "Redoxon Üçlü Etki C+D+Çinko 15 Efervesan",
      brand: "Bayer",
      category: "Vitamin & Takviye",
      prescription: false,
      price: 295.0,
      unit: "Tüp",
      description: "Bağışıklık sisteminin normal fonksiyonuna destek olan efervesan takviye."
    },
    {
      id: "bepanthol-baby",
      name: "Bepanthol Baby Pişik Önleyici Merhem 100g",
      brand: "Bayer",
      category: "Anne & Bebek",
      prescription: false,
      price: 389.0,
      unit: "Tüp",
      description: "Hassas bebek cildi için günlük nemlendirici ve koruyucu bariyer merhem."
    },
    {
      id: "serum-fizyolojik",
      name: "Gifrer Serum Fizyolojik 20x5 ml Flakon",
      brand: "Gifrer",
      category: "Anne & Bebek",
      prescription: false,
      price: 195.0,
      unit: "Kutu",
      description: "Bebek ve yetişkinlerde burun ve göz hijyeni için steril izotonik çözelti."
    },
    {
      id: "laroche-anthelios",
      name: "La Roche-Posay Anthelios UVmune SPF 50+",
      brand: "La Roche-Posay",
      category: "Dermokozmetik",
      prescription: false,
      price: 780.0,
      unit: "50 ml",
      description: "Hassas ciltler için çok yüksek UVA/UVB korumalı akışkan güneş kremi."
    },
    {
      id: "cerave-nemlendirici",
      name: "CeraVe Nemlendirici Krem 340g",
      brand: "CeraVe",
      category: "Dermokozmetik",
      prescription: false,
      price: 640.0,
      unit: "Kavanoz",
      description: "3 temel seramid ve hyaluronik asit içeren kuru ciltlere özel bariyer kremi."
    },
    {
      id: "omron-tansiyon",
      name: "Omron M2 Basic Üst Koldan Tansiyon Aleti",
      brand: "Omron",
      category: "Medikal & İlk Yardım",
      prescription: false,
      price: 1850.0,
      unit: "Adet",
      description: "Osilometrik yöntemle düzensiz nabız tespiti yapabilen dijital tansiyon ölçer."
    },
    {
      id: "braun-atesolcer",
      name: "Braun ThermoScan 3 Kulaktan Ateş Ölçer",
      brand: "Braun",
      category: "Medikal & İlk Yardım",
      prescription: false,
      price: 1620.0,
      unit: "Adet",
      description: "1 saniyede sesli ateş uyarısı veren hassas dijital termometre."
    },
    {
      id: "augmentin-1000",
      name: "Augmentin BID 1000 mg 14 Film Tablet",
      brand: "GSK",
      category: "Reçeteli İlaç",
      prescription: true,
      price: 215.0,
      unit: "Kutu",
      description: "Yalnızca geçerli doktor reçetesi ile temin edilebilen antibiyotik."
    },
    {
      id: "steril-gazli-bez",
      name: "Roll Steril Gazlı Bez 10x10 cm (50'li)",
      brand: "Roll",
      category: "Medikal & İlk Yardım",
      prescription: false,
      price: 118.0,
      unit: "Paket",
      description: "Yara pansumanı ve ilk yardım çantası için tek tek steril paketli kompres."
    },
    {
      id: "aptamil-1",
      name: "Aptamil 1 Bebek Sütü 800g (0-6 Ay)",
      brand: "Nutricia",
      category: "Anne & Bebek",
      prescription: false,
      price: 690.0,
      unit: "Kutu",
      description: "0-6 ay arası bebekler için özel formüle edilmiş başlangıç maması."
    }
  ],

  // Eczaneler ve haftalık program + ürün stokları
  // schedule: [Paz, Pzt, Sal, Çar, Per, Cum, Cmt] -> { open: "HH:MM", close: "HH:MM" } veya null (kapalı)
  // dutyDays: nöbetçi olduğu günler (0..6) - nöbet günü ertesi sabah 08:30'a kadar kesintisiz açık kabul edilir
  pharmacies: [
    {
      id: "ecz-carsimerkez",
      name: "Çarşı Merkez Eczanesi",
      pharmacist: "Ecz. Selin Yılmaz",
      district: "Merkez",
      neighborhood: "Çarşı Mah.",
      address: "İnönü Cad. No: 24/A, Merkez / Artvin",
      phone: "0 (466) 212 14 30",
      distanceKm: 0.4,
      mapPos: { x: 54, y: 55 },
      dutyDays: [0, 3], // Pazar ve Çarşamba nöbetçi
      features: ["7/24 Nöbetçi Günleri", "Tansiyon Ölçümü", "Dermokozmetik Uzmanı"],
      schedule: {
        0: null,
        1: { open: "08:30", close: "19:00" },
        2: { open: "08:30", close: "19:00" },
        3: { open: "08:30", close: "19:00" },
        4: { open: "08:30", close: "19:00" },
        5: { open: "08:30", close: "19:00" },
        6: { open: "09:00", close: "18:30" }
      },
      inventory: {
        "parol-500": { qty: 24, restock: null },
        "nurofen-cold": { qty: 11, restock: null },
        "majezik-100": { qty: 8, restock: null },
        "otrivine-sprey": { qty: 3, restock: null },
        "redoxon-c": { qty: 16, restock: null },
        "bepanthol-baby": { qty: 9, restock: null },
        "serum-fizyolojik": { qty: 0, restock: "Yarın 09:30" },
        "laroche-anthelios": { qty: 6, restock: null },
        "cerave-nemlendirici": { qty: 2, restock: null },
        "omron-tansiyon": { qty: 4, restock: null },
        "braun-atesolcer": { qty: 0, restock: "Pazartesi 11:00" },
        "augmentin-1000": { qty: 14, restock: null },
        "steril-gazli-bez": { qty: 19, restock: null },
        "aptamil-1": { qty: 5, restock: null }
      }
    },
    {
      id: "ecz-coruhpark",
      name: "Çoruh Park Eczanesi",
      pharmacist: "Ecz. Kerem Demirtaş",
      district: "Merkez",
      neighborhood: "Yeni Mah.",
      address: "Kazım Karabekir Cad. No: 58/B, Merkez / Artvin",
      phone: "0 (466) 212 38 75",
      distanceKm: 1.2,
      mapPos: { x: 64, y: 69 },
      dutyDays: [6], // Cumartesi nöbetçi
      features: ["Dermokozmetik Danışmanlık", "Soğuk Zincir", "Hastane Yakını"],
      schedule: {
        0: null,
        1: { open: "08:30", close: "19:30" },
        2: { open: "08:30", close: "19:30" },
        3: { open: "08:30", close: "19:30" },
        4: { open: "08:30", close: "19:30" },
        5: { open: "08:30", close: "19:30" },
        6: { open: "08:30", close: "19:00" }
      },
      inventory: {
        "parol-500": { qty: 30, restock: null },
        "nurofen-cold": { qty: 0, restock: "Bugün 17:30" },
        "majezik-100": { qty: 12, restock: null },
        "otrivine-sprey": { qty: 10, restock: null },
        "redoxon-c": { qty: 20, restock: null },
        "bepanthol-baby": { qty: 15, restock: null },
        "serum-fizyolojik": { qty: 18, restock: null },
        "laroche-anthelios": { qty: 12, restock: null },
        "cerave-nemlendirici": { qty: 7, restock: null },
        "omron-tansiyon": { qty: 2, restock: null },
        "braun-atesolcer": { qty: 5, restock: null },
        "augmentin-1000": { qty: 9, restock: null },
        "steril-gazli-bez": { qty: 25, restock: null },
        "aptamil-1": { qty: 0, restock: "Yarın 10:00" }
      }
    },
    {
      id: "ecz-hopasahil",
      name: "Hopa Sahil Eczanesi",
      pharmacist: "Ecz. Zeynep Karahan",
      district: "Hopa",
      neighborhood: "Kuledibi Mah.",
      address: "Ortahopa Cad. No: 18, Hopa / Artvin",
      phone: "0 (466) 351 42 10",
      distanceKm: 4.8,
      mapPos: { x: 25, y: 21 },
      dutyDays: [2, 5], // Salı ve Cuma nöbetçi
      features: ["Anne & Bebek Köşesi", "Tansiyon & Şeker Ölçümü"],
      schedule: {
        0: null,
        1: { open: "08:30", close: "19:00" },
        2: { open: "08:30", close: "19:00" },
        3: { open: "08:30", close: "19:00" },
        4: { open: "08:30", close: "19:00" },
        5: { open: "08:30", close: "19:00" },
        6: { open: "09:00", close: "18:00" }
      },
      inventory: {
        "parol-500": { qty: 3, restock: null },
        "nurofen-cold": { qty: 7, restock: null },
        "majezik-100": { qty: 0, restock: "Yarın 09:00" },
        "otrivine-sprey": { qty: 14, restock: null },
        "redoxon-c": { qty: 0, restock: "Pazartesi 10:30" },
        "bepanthol-baby": { qty: 11, restock: null },
        "serum-fizyolojik": { qty: 22, restock: null },
        "laroche-anthelios": { qty: 0, restock: "Salı 13:00" },
        "cerave-nemlendirici": { qty: 6, restock: null },
        "omron-tansiyon": { qty: 0, restock: "Yarın 12:00" },
        "braun-atesolcer": { qty: 3, restock: null },
        "augmentin-1000": { qty: 11, restock: null },
        "steril-gazli-bez": { qty: 8, restock: null },
        "aptamil-1": { qty: 9, restock: null }
      }
    },
    {
      id: "ecz-arhavikavak",
      name: "Arhavi Kavak Eczanesi",
      pharmacist: "Ecz. Murat Aksoy",
      district: "Arhavi",
      neighborhood: "Musazade Mah.",
      address: "Atatürk Bulvarı No: 41, Arhavi / Artvin",
      phone: "0 (466) 312 65 20",
      distanceKm: 6.1,
      mapPos: { x: 16, y: 40 },
      dutyDays: [1], // Pazartesi nöbetçi
      features: ["Majistral İlaç Hazırlama", "Engelli Erişimi"],
      schedule: {
        0: null,
        1: { open: "08:30", close: "18:30" },
        2: { open: "08:30", close: "18:30" },
        3: { open: "08:30", close: "18:30" },
        4: { open: "08:30", close: "18:30" },
        5: { open: "08:30", close: "18:30" },
        6: { open: "09:30", close: "17:00" }
      },
      inventory: {
        "parol-500": { qty: 16, restock: null },
        "nurofen-cold": { qty: 5, restock: null },
        "majezik-100": { qty: 10, restock: null },
        "otrivine-sprey": { qty: 0, restock: "Yarın 09:00" },
        "redoxon-c": { qty: 8, restock: null },
        "bepanthol-baby": { qty: 2, restock: null },
        "serum-fizyolojik": { qty: 12, restock: null },
        "laroche-anthelios": { qty: 4, restock: null },
        "cerave-nemlendirici": { qty: 0, restock: "Çarşamba 14:00" },
        "omron-tansiyon": { qty: 3, restock: null },
        "braun-atesolcer": { qty: 2, restock: null },
        "augmentin-1000": { qty: 0, restock: "Bugün 18:00" },
        "steril-gazli-bez": { qty: 31, restock: null },
        "aptamil-1": { qty: 4, restock: null }
      }
    },
    {
      id: "ecz-borckakaragol",
      name: "Borçka Karagöl Eczanesi",
      pharmacist: "Ecz. Defne Arslan",
      district: "Borçka",
      neighborhood: "Merkez Mah.",
      address: "Cumhuriyet Cad. No: 15/C, Borçka / Artvin",
      phone: "0 (466) 415 29 44",
      distanceKm: 3.1,
      mapPos: { x: 42, y: 36 },
      dutyDays: [4], // Perşembe nöbetçi
      features: ["Geniş Dermokozmetik Stoğu", "Soğuk Zincir", "Cilt Analizi"],
      schedule: {
        0: null,
        1: { open: "08:30", close: "20:00" },
        2: { open: "08:30", close: "20:00" },
        3: { open: "08:30", close: "20:00" },
        4: { open: "08:30", close: "20:00" },
        5: { open: "08:30", close: "20:00" },
        6: { open: "09:00", close: "19:30" }
      },
      inventory: {
        "parol-500": { qty: 19, restock: null },
        "nurofen-cold": { qty: 14, restock: null },
        "majezik-100": { qty: 6, restock: null },
        "otrivine-sprey": { qty: 9, restock: null },
        "redoxon-c": { qty: 22, restock: null },
        "bepanthol-baby": { qty: 7, restock: null },
        "serum-fizyolojik": { qty: 10, restock: null },
        "laroche-anthelios": { qty: 19, restock: null },
        "cerave-nemlendirici": { qty: 14, restock: null },
        "omron-tansiyon": { qty: 5, restock: null },
        "braun-atesolcer": { qty: 7, restock: null },
        "augmentin-1000": { qty: 12, restock: null },
        "steril-gazli-bez": { qty: 15, restock: null },
        "aptamil-1": { qty: 0, restock: "Yarın 11:00" }
      }
    },
    {
      id: "ecz-savsatyayla",
      name: "Şavşat Yayla Eczanesi",
      pharmacist: "Ecz. Hakan Öztürk",
      district: "Şavşat",
      neighborhood: "Söğütlü Mah.",
      address: "Meydan Cad. No: 9/A, Şavşat / Artvin",
      phone: "0 (466) 517 18 60",
      distanceKm: 7.4,
      mapPos: { x: 81, y: 42 },
      dutyDays: [0, 6], // Cumartesi & Pazar nöbet dönüşümü örneği
      features: ["Devlet Hastanesi Yakını", "Medikal Cihaz Desteği", "7/24 Nöbetçi Günleri"],
      schedule: {
        0: null,
        1: { open: "08:00", close: "19:00" },
        2: { open: "08:00", close: "19:00" },
        3: { open: "08:00", close: "19:00" },
        4: { open: "08:00", close: "19:00" },
        5: { open: "08:00", close: "19:00" },
        6: { open: "08:30", close: "18:00" }
      },
      inventory: {
        "parol-500": { qty: 40, restock: null },
        "nurofen-cold": { qty: 18, restock: null },
        "majezik-100": { qty: 21, restock: null },
        "otrivine-sprey": { qty: 15, restock: null },
        "redoxon-c": { qty: 11, restock: null },
        "bepanthol-baby": { qty: 0, restock: "Yarın 09:30" },
        "serum-fizyolojik": { qty: 30, restock: null },
        "laroche-anthelios": { qty: 3, restock: null },
        "cerave-nemlendirici": { qty: 4, restock: null },
        "omron-tansiyon": { qty: 9, restock: null },
        "braun-atesolcer": { qty: 8, restock: null },
        "augmentin-1000": { qty: 25, restock: null },
        "steril-gazli-bez": { qty: 42, restock: null },
        "aptamil-1": { qty: 11, restock: null }
      }
    },
    {
      id: "ecz-kemalpasamerkez",
      name: "Kemalpaşa Merkez Eczanesi",
      pharmacist: "Ecz. Emre Kaya",
      district: "Kemalpaşa",
      neighborhood: "Cumhuriyet Mah.",
      address: "Sarp Yolu Cad. No: 14/A, Kemalpaşa / Artvin",
      phone: "0 (466) 361 24 50",
      distanceKm: 5.5,
      mapPos: { x: 35, y: 12 },
      dutyDays: [4], // Perşembe nöbetçi
      features: ["Sarp Güzergahı Üzeri", "Tansiyon Ölçümü", "7/24 Nöbetçi Günleri"],
      schedule: {
        0: null,
        1: { open: "08:30", close: "19:00" },
        2: { open: "08:30", close: "19:00" },
        3: { open: "08:30", close: "19:00" },
        4: { open: "08:30", close: "19:00" },
        5: { open: "08:30", close: "19:00" },
        6: { open: "09:00", close: "18:00" }
      },
      inventory: {
        "parol-500": { qty: 22, restock: null },
        "nurofen-cold": { qty: 9, restock: null },
        "majezik-100": { qty: 5, restock: null },
        "otrivine-sprey": { qty: 12, restock: null },
        "redoxon-c": { qty: 14, restock: null },
        "bepanthol-baby": { qty: 8, restock: null },
        "serum-fizyolojik": { qty: 16, restock: null },
        "laroche-anthelios": { qty: 0, restock: "Yarın 10:30" },
        "cerave-nemlendirici": { qty: 5, restock: null },
        "omron-tansiyon": { qty: 3, restock: null },
        "braun-atesolcer": { qty: 4, restock: null },
        "augmentin-1000": { qty: 10, restock: null },
        "steril-gazli-bez": { qty: 20, restock: null },
        "aptamil-1": { qty: 7, restock: null }
      }
    }
  ]
};
