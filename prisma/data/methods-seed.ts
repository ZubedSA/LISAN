export interface SentencePatternSeed {
  slug: string;
  patternArabic: string;
  patternTranslit: string;
  patternMeaningId: string;
  usageNotes: string;
  levelCode: "MUBTADI" | "ASASI" | "MUTAWASSITH" | "MUTAQADDIM" | "MUMTAZ";
  orderIndex: number;
  examples: Array<{
    arabic: string;
    transliteration: string;
    meaningId: string;
  }>;
}

export const SENTENCE_PATTERNS_SEED: SentencePatternSeed[] = [
  {
    slug: "uridu-an",
    patternArabic: "أُرِيدُ أَنْ + فِعْلٌ مُضَارِعٌ",
    patternTranslit: "Urīdu an + fi'lun muḍāri'",
    patternMeaningId: "Saya ingin (melakukan sesuatu)...",
    usageNotes:
      "Gunakan 'أُرِيدُ أَنْ' diikuti kata kerja mudhari' berharakat akhir fathah (manshub) untuk menyatakan keinginan dengan sopan.",
    levelCode: "MUBTADI",
    orderIndex: 1,
    examples: [
      {
        arabic: "أُرِيدُ أَنْ أَشْرَبَ الْمَاءَ",
        transliteration: "Urīdu an asyrabal-mā'a",
        meaningId: "Saya ingin minum air",
      },
      {
        arabic: "أُرِيدُ أَنْ أَقْرَأَ الْكِتَابَ",
        transliteration: "Urīdu an aqra'al-kitāba",
        meaningId: "Saya ingin membaca buku",
      },
      {
        arabic: "أُرِيدُ أَنْ أَذْهَبَ إِلَى الْمَسْجِدِ",
        transliteration: "Urīdu an adzhaba ilal-masjidi",
        meaningId: "Saya ingin pergi ke masjid",
      },
    ],
  },
  {
    slug: "min-fadlika-ayna",
    patternArabic: "مِنْ فَضْلِكَ، أَيْنَ ... ؟",
    patternTranslit: "Min faḍlika, ayna ... ?",
    patternMeaningId: "Permisi / Tolong, di mana ... ?",
    usageNotes:
      "Pola paling praktis saat bepergian untuk menanyakan lokasi tempat umum secara santun.",
    levelCode: "MUBTADI",
    orderIndex: 2,
    examples: [
      {
        arabic: "مِنْ فَضْلِكَ أَيْنَ الْمَحَطَّةُ",
        transliteration: "Min faḍlika aynal-maḥaṭṭatu",
        meaningId: "Permisi, di mana stasiun?",
      },
      {
        arabic: "مِنْ فَضْلِكَ أَيْنَ بَابُ الْمَطَارِ",
        transliteration: "Min faḍlika ayna bābul-maṭāri",
        meaningId: "Permisi, di mana pintu bandara?",
      },
    ],
  },
  {
    slug: "hal-yumkinuni-an",
    patternArabic: "هَلْ يُمْكِنُنِي أَنْ ... ؟",
    patternTranslit: "Hal yumkinunī an ... ?",
    patternMeaningId: "Bolehkah / Bisakah saya ... ?",
    usageNotes:
      "Digunakan untuk meminta izin atau bantuan dalam situasi formal maupun sehari-hari.",
    levelCode: "ASASI",
    orderIndex: 1,
    examples: [
      {
        arabic: "هَلْ يُمْكِنُنِي أَنْ أَجْلِسَ هُنَا",
        transliteration: "Hal yumkinunī an ajlisa hunā",
        meaningId: "Bolehkah saya duduk di sini?",
      },
      {
        arabic: "هَلْ يُمْكِنُنِي أَنْ أَسْأَلَ سُؤَالًا",
        transliteration: "Hal yumkinunī an as'ala su'ālan",
        meaningId: "Bolehkah saya mengajukan satu pertanyaan?",
      },
    ],
  },
  {
    slug: "kam-siru-hadza",
    patternArabic: "كَمْ سِعْرُ هٰذَا / هٰذِهِ ... ؟",
    patternTranslit: "Kam si'ru hādzā / hādzihī ... ?",
    patternMeaningId: "Berapa harga ... ini?",
    usageNotes:
      "Gunakan 'هٰذَا' untuk benda mudzakkar dan 'هٰذِهِ' untuk benda mu'annats (berakhiran ta' marbuthah).",
    levelCode: "ASASI",
    orderIndex: 2,
    examples: [
      {
        arabic: "كَمْ سِعْرُ هٰذَا الْقَمِيصِ الْأَبْيَضِ",
        transliteration: "Kam si'ru hādzal-qamīṣil-abyaḍi",
        meaningId: "Berapa harga kemeja putih ini?",
      },
      {
        arabic: "كَمْ سِعْرُ هٰذِهِ الْحَقِيبَةِ الْكَبِيرَةِ",
        transliteration: "Kam si'ru hādzihil-ḥaqībatil-kabīrati",
        meaningId: "Berapa harga tas besar ini?",
      },
    ],
  },
  {
    slug: "yajibu-alayna-an",
    patternArabic: "يَجِبُ عَلَيْنَا أَنْ ...",
    patternTranslit: "Yajibu 'alaynā an ...",
    patternMeaningId: "Kita wajib / harus ...",
    usageNotes:
      "Menyatakan keharusan atau tanggung jawab bersama. Ganti dhamir (عَلَيْكَ / عَلَيْهِ / عَلَيْنَا) sesuai pelaku.",
    levelCode: "MUTAWASSITH",
    orderIndex: 1,
    examples: [
      {
        arabic: "يَجِبُ عَلَيْنَا أَنْ نُحَافِظَ عَلَى الْبِيئَةِ",
        transliteration: "Yajibu 'alaynā an nuḥāfiẓa 'alal-bī'ati",
        meaningId: "Kita wajib menjaga lingkungan",
      },
      {
        arabic: "يَجِبُ عَلَيْنَا أَنْ نَحْتَرِمَ الْمُعَلِّمَ",
        transliteration: "Yajibu 'alaynā an naḥtarimal-mu'allima",
        meaningId: "Kita wajib menghormati guru",
      },
    ],
  },
  {
    slug: "ma-rayuka-fi",
    patternArabic: "مَا رَأْيُكَ فِي ... ؟",
    patternTranslit: "Mā ra'yuka fī ... ?",
    patternMeaningId: "Apa pendapatmu tentang ... ?",
    usageNotes:
      "Pola pembuka diskusi untuk meminta pandangan lawan bicara mengenai suatu ide atau topik.",
    levelCode: "MUTAWASSITH",
    orderIndex: 2,
    examples: [
      {
        arabic: "مَا رَأْيُكَ فِي هٰذِهِ الْفِكْرَةِ الْجَدِيدَةِ",
        transliteration: "Mā ra'yuka fī hādzihil-fikratil-jadīdati",
        meaningId: "Apa pendapatmu tentang gagasan baru ini?",
      },
      {
        arabic: "مَا رَأْيُكَ فِي تَنْظِيمِ الْوَقْتِ",
        transliteration: "Mā ra'yuka fī tanẓīmil-waqti",
        meaningId: "Apa pendapatmu tentang pengaturan waktu?",
      },
    ],
  },
  {
    slug: "la-budda-min",
    patternArabic: "لَا بُدَّ مِنْ ... لِتَحْقِيقِ ...",
    patternTranslit: "Lā budda min ... litaḥqīqi ...",
    patternMeaningId: "Mutlak diperlukan ... demi mewujudkan ...",
    usageNotes:
      "Diikuti oleh mashdar (kata benda verbal) setelah 'مِنْ' dan 'لِتَحْقِيقِ'. Sangat sering dipakai dalam tulisan ilmiah.",
    levelCode: "MUTAQADDIM",
    orderIndex: 1,
    examples: [
      {
        arabic: "لَا بُدَّ مِنَ التَّعَاوُنِ لِتَحْقِيقِ النَّجَاحِ",
        transliteration: "Lā budda minat-ta'āwuni litaḥqīqin-najāḥi",
        meaningId: "Mutlak diperlukan kerja sama demi mewujudkan kesuksesan",
      },
      {
        arabic: "لَا بُدَّ مِنَ الصَّبْرِ لِتَحْقِيقِ الْهَدَفِ",
        transliteration: "Lā budda minaṣ-ṣabri litaḥqīqil-hadafi",
        meaningId: "Mutlak diperlukan kesabaran demi mencapai tujuan",
      },
    ],
  },
  {
    slug: "ala-ar-raghmi-min",
    patternArabic: "عَلَى الرَّغْمِ مِنْ ... فَإِنَّ ...",
    patternTranslit: "'Alar-raghmi min ... fa'inna ...",
    patternMeaningId: "Meskipun ... sesungguhnya ...",
    usageNotes:
      "Struktur kontras tingkat mahir untuk membangun argumen yang seimbang dalam esai atau pidato formal.",
    levelCode: "MUMTAZ",
    orderIndex: 1,
    examples: [
      {
        arabic: "عَلَى الرَّغْمِ مِنَ الصُّعُوبَةِ فَإِنَّ الْأَمَلَ بَاقٍ",
        transliteration: "'Alar-raghmi minaṣ-ṣu'ūbati fa'innal-amala bāqin",
        meaningId: "Meskipun terdapat kesulitan, sesungguhnya harapan tetap ada",
      },
      {
        arabic: "عَلَى الرَّغْمِ مِنَ الِاخْتِلَافِ فَإِنَّ الْحِوَارَ مُمْكِنٌ",
        transliteration: "'Alar-raghmi minal-ikhtilāfi fa'innal-ḥiwāra mumkinun",
        meaningId: "Meskipun ada perbedaan, sesungguhnya dialog tetap mungkin dilakukan",
      },
    ],
  },
];

export interface SituationalDialogueSeed {
  slug: string;
  title: string;
  arabicTitle: string;
  scenario: string;
  levelCode: "MUBTADI" | "ASASI" | "MUTAWASSITH" | "MUTAQADDIM" | "MUMTAZ";
  orderIndex: number;
  lines: Array<{
    speakerAr: string;
    speakerId: string;
    arabic: string;
    transliteration: string;
    translationId: string;
  }>;
  keyVocab: Array<{ arabic: string; meaningId: string }>;
  questions: Array<{
    id: string;
    questionText: string;
    options: Array<{ id: string; text: string }>;
    correctKey: string;
  }>;
}

export const SITUATIONAL_DIALOGUES_SEED: SituationalDialogueSeed[] = [
  {
    slug: "bandara-kedatangan",
    title: "Kedatangan di Bandara",
    arabicTitle: "فِي الْمَطَارِ",
    scenario: "Bandara & Perjalanan",
    levelCode: "MUBTADI",
    orderIndex: 1,
    lines: [
      {
        speakerAr: "الْمُوَظَّفُ",
        speakerId: "Petugas",
        arabic: "أَهْلًا وَسَهْلًا، جَوَازُ السَّفَرِ مِنْ فَضْلِكَ.",
        transliteration: "Ahlan wa sahlan, jawāzus-safari min faḍlika.",
        translationId: "Selamat datang, tolong tunjukkan paspor Anda.",
      },
      {
        speakerAr: "الْمُسَافِرُ",
        speakerId: "Musafir",
        arabic: "تَفَضَّلْ، هٰذَا هُوَ جَوَازُ السَّفَرِ وَالتَّذْكِرَةُ.",
        transliteration: "Tafaḍḍal, hādzā huwa jawāzus-safari wat-tadzkiratu.",
        translationId: "Silakan, ini paspor dan tiketnya.",
      },
      {
        speakerAr: "الْمُوَظَّفُ",
        speakerId: "Petugas",
        arabic: "مَا سَبَبُ زِيَارَتِكَ إِلَى هٰذَا الْبَلَدِ؟",
        transliteration: "Mā sababu ziyāratika ilā hādzal-baladi?",
        translationId: "Apa tujuan kunjungan Anda ke negara ini?",
      },
      {
        speakerAr: "الْمُسَافِرُ",
        speakerId: "Musafir",
        arabic: "جِئْتُ لِلدِّرَاسَةِ وَتَعَلُّمِ اللُّغَةِ الْعَرَبِيَّةِ.",
        transliteration: "Ji'tu lid-dirāsati wa ta'allumil-lughatil-'arabiyyati.",
        translationId: "Saya datang untuk studi dan mempelajari bahasa Arab.",
      },
    ],
    keyVocab: [
      { arabic: "جَوَازُ السَّفَرِ", meaningId: "Paspor" },
      { arabic: "تَفَضَّلْ", meaningId: "Silakan" },
      { arabic: "تَذْكِرَةٌ", meaningId: "Tiket" },
    ],
    questions: [
      {
        id: "q1",
        questionText: "Apa dokumen yang diminta oleh petugas bandara?",
        options: [
          { id: "a", text: "Kartu perpustakaan" },
          { id: "b", text: "Paspor" },
          { id: "c", text: "Surat dokter" },
        ],
        correctKey: "b",
      },
      {
        id: "q2",
        questionText: "Apa tujuan musafir datang ke negara tersebut?",
        options: [
          { id: "a", text: "Berdagang pakaian" },
          { id: "b", text: "Studi dan belajar bahasa Arab" },
          { id: "c", text: "Mengunjungi paman" },
        ],
        correctKey: "b",
      },
    ],
  },
  {
    slug: "pasar-toko-buku",
    title: "Membeli Buku di Pasar",
    arabicTitle: "فِي مَتْجَرِ الْكُتُبِ",
    scenario: "Pasar & Jual Beli",
    levelCode: "ASASI",
    orderIndex: 1,
    lines: [
      {
        speakerAr: "الْمُشْتَرِي",
        speakerId: "Pembeli",
        arabic: "السَّلَامُ عَلَيْكُمْ، أُرِيدُ مُعْجَمًا عَرَبِيًّا مُنَاسِبًا لِلْمُبْتَدِئِينَ.",
        transliteration: "As-salāmu 'alaikum, urīdu mu'jaman 'arabiyyan munāsiban lil-mubtadi'īna.",
        translationId: "Assalamu'alaikum, saya menginginkan kamus bahasa Arab yang cocok untuk pemula.",
      },
      {
        speakerAr: "الْبَائِعُ",
        speakerId: "Penjual",
        arabic: "وَعَلَيْكُمُ السَّلَامُ، لَدَيْنَا هٰذَا الْمُعْجَمُ الْجَدِيدُ، أُسْلُوبُهُ وَاضِحٌ وَسَهْلٌ.",
        transliteration: "Wa 'alaikumus-salām, ladaynā hādzal-mu'jamul-jadīdu, uslūbuhu wāḍiḥun wa sahlun.",
        translationId: "Wa'alaikumussalam, kami punya kamus baru ini, penyajiannya jelas dan mudah.",
      },
      {
        speakerAr: "الْمُشْتَرِي",
        speakerId: "Pembeli",
        arabic: "مُمْتَازٌ! كَمْ سِعْرُ هٰذَا الْمُعْجَمِ؟",
        transliteration: "Mumtāzun! Kam si'ru hādzal-mu'jami?",
        translationId: "Bagus sekali! Berapa harga kamus ini?",
      },
      {
        speakerAr: "الْبَائِعُ",
        speakerId: "Penjual",
        arabic: "سِعْرُهُ عِشْرُونَ رِيَالًا فَقَطْ.",
        transliteration: "Si'ruhu 'isyrūna riyālan faqaṭ.",
        translationId: "Harganya hanya dua puluh riyal.",
      },
    ],
    keyVocab: [
      { arabic: "مُعْجَمٌ", meaningId: "Kamus" },
      { arabic: "مُنَاسِبٌ", meaningId: "Cocok / Sesuai" },
      { arabic: "كَمْ سِعْرُ", meaningId: "Berapa harga" },
    ],
    questions: [
      {
        id: "q1",
        questionText: "Buku apa yang dicari oleh pembeli?",
        options: [
          { id: "a", text: "Kamus bahasa Arab untuk pemula" },
          { id: "b", text: "Novel sejarah" },
          { id: "c", text: "Majalah olahraga" },
        ],
        correctKey: "a",
      },
    ],
  },
  {
    slug: "masjid-halaqah",
    title: "Berkenalan di Masjid Sebelum Kajian",
    arabicTitle: "فِي الْمَسْجِدِ",
    scenario: "Masjid & Majelis Ilmu",
    levelCode: "ASASI",
    orderIndex: 2,
    lines: [
      {
        speakerAr: "حَسَنٌ",
        speakerId: "Hasan",
        arabic: "تَقَبَّلَ اللّٰهُ صَلَاتَكَ يَا أَخِي، هَلْ تَنْتَظِرُ دَرْسَ التَّفْسِيرِ؟",
        transliteration: "Taqabbalallāhu ṣalātaka yā akhī, hal tantaẓiru darsat-tafsīri?",
        translationId: "Semoga Allah menerima shalatmu wahai saudaraku, apakah engkau menunggu kajian tafsir?",
      },
      {
        speakerAr: "فَارُوقٌ",
        speakerId: "Faruq",
        arabic: "آمِينَ وَإِيَّاكَ. نَعَمْ، هٰذِهِ أَوَّلُ مَرَّةٍ أَحْضُرُ فِيهَا هٰذَا الْمَجْلِسَ.",
        transliteration: "Āmīn wa iyyāka. Na'am, hādzihī awwalu marratin aḥḍuru fīhā hādzal-majlisa.",
        translationId: "Amin, semoga engkau juga. Ya, ini pertama kalinya saya menghadiri majelis ini.",
      },
      {
        speakerAr: "حَسَنٌ",
        speakerId: "Hasan",
        arabic: "مَرْحَبًا بِكَ! الدَّرْسُ يَبْدَأُ بَعْدَ عَشْرِ دَقَائِقَ إِنْ شَاءَ اللّٰهُ.",
        transliteration: "Marḥaban bika! Ad-darsu yabda'u ba'da 'asyri daqā'iqa in syā'allāh.",
        translationId: "Selamat datang! Kajiannya dimulai sepuluh menit lagi insyaAllah.",
      },
    ],
    keyVocab: [
      { arabic: "تَنْتَظِرُ", meaningId: "Menunggu" },
      { arabic: "مَجْلِسٌ", meaningId: "Majelis" },
      { arabic: "عَشْرِ دَقَائِقَ", meaningId: "Sepuluh menit" },
    ],
    questions: [
      {
        id: "q1",
        questionText: "Kapan kajian tafsir akan dimulai?",
        options: [
          { id: "a", text: "Besok pagi" },
          { id: "b", text: "Sepuluh menit lagi" },
          { id: "c", text: "Setelah shalat Isya" },
        ],
        correctKey: "b",
      },
    ],
  },
  {
    slug: "klinik-kesehatan",
    title: "Konsultasi dengan Dokter di Klinik",
    arabicTitle: "عِنْدَ الطَّبِيبِ",
    scenario: "Rumah Sakit & Kesehatan",
    levelCode: "MUTAWASSITH",
    orderIndex: 1,
    lines: [
      {
        speakerAr: "الطَّبِيبُ",
        speakerId: "Dokter",
        arabic: "مَا الَّذِي تَشْعُرُ بِهِ الْيَوْمَ؟",
        transliteration: "Malladzī tasy'uru bihil-yawma?",
        translationId: "Apa yang Anda rasakan hari ini?",
      },
      {
        speakerAr: "الْمَرِيضُ",
        speakerId: "Pasien",
        arabic: "أَشْعُرُ بِصُدَاعٍ شَدِيدٍ وَحُمَّى مُنْذُ لَيْلَةِ أَمْسِ.",
        transliteration: "Asy'uru biṣudā'in syadīdin wa ḥummā mundzu laylati amsi.",
        translationId: "Saya merasakan sakit kepala berat dan demam sejak tadi malam.",
      },
      {
        speakerAr: "الطَّبِيبُ",
        speakerId: "Dokter",
        arabic: "لَا تَقْلَقْ، خُذْ هٰذَا الدَّوَاءَ ثَلَاثَ مَرَّاتٍ بَعْدَ الطَّعَامِ وَاسْتَرِحْ جَيِّدًا.",
        transliteration: "Lā taqlaq, khudz hādzad-dawā'a tsalātsa marrātin ba'daṭ-ṭa'āmi wastariḥ jayyidan.",
        translationId: "Jangan khawatir, minumlah obat ini tiga kali setelah makan dan beristirahatlah dengan baik.",
      },
    ],
    keyVocab: [
      { arabic: "صُدَاعٌ", meaningId: "Sakit kepala" },
      { arabic: "حُمَّى", meaningId: "Demam" },
      { arabic: "دَوَاءٌ", meaningId: "Obat" },
    ],
    questions: [
      {
        id: "q1",
        questionText: "Bagaimana aturan minum obat yang disarankan dokter?",
        options: [
          { id: "a", text: "Satu kali sebelum tidur" },
          { id: "b", text: "Tiga kali setelah makan" },
          { id: "c", text: "Dua kali sebelum sarapan" },
        ],
        correctKey: "b",
      },
    ],
  },
  {
    slug: "diskusi-perpustakaan-kampus",
    title: "Diskusi Metodologi Riset di Kampus",
    arabicTitle: "حِوَارٌ عِلْمِيٌّ فِي الْجَامِعَةِ",
    scenario: "Kampus & Akademik",
    levelCode: "MUTAQADDIM",
    orderIndex: 1,
    lines: [
      {
        speakerAr: "سَلْمَى",
        speakerId: "Salma",
        arabic: "كَيْفَ يَسِيرُ بَحْثُكِ حَوْلَ تَطَوُّرِ تَعْلِيمِ اللُّغَةِ الْعَرَبِيَّةِ؟",
        transliteration: "Kayfa yasīru baḥtsuki ḥawla taṭawwuri ta'līmil-lughatil-'arabiyyati?",
        translationId: "Bagaimana perkembangan penelitianmu tentang pengembangan pengajaran bahasa Arab?",
      },
      {
        speakerAr: "نَبِيلَةُ",
        speakerId: "Nabila",
        arabic: "جَمَعْتُ الْمَرَاجِعَ الْأَسَاسِيَّةَ، وَأُرَكِّزُ الْآنَ عَلَى تَحْلِيلِ الْبَيَانَاتِ بِمَنْهَجِيَّةٍ دَقِيقَةٍ.",
        transliteration: "Jama'tul-marāji'al-asāsiyyata, wa urakkizul-āna 'alā taḥlīlil-bayānāti bimanhajiyyatin daqīqatin.",
        translationId: "Saya telah mengumpulkan referensi utama, dan sekarang berfokus menganalisis data dengan metodologi yang teliti.",
      },
    ],
    keyVocab: [
      { arabic: "مَرَاجِعُ", meaningId: "Referensi" },
      { arabic: "تَحْلِيلُ الْبَيَانَاتِ", meaningId: "Analisis data" },
      { arabic: "مَنْهَجِيَّةٌ", meaningId: "Metodologi" },
    ],
    questions: [
      {
        id: "q1",
        questionText: "Pada tahap apa penelitian Nabila saat ini?",
        options: [
          { id: "a", text: "Baru memilih judul" },
          { id: "b", text: "Menganalisis data penelitian" },
          { id: "c", text: "Mencetak ijazah" },
        ],
        correctKey: "b",
      },
    ],
  },
  {
    slug: "seminar-bahasa-peradaban",
    title: "Bahasa Arab di Era Transformasi Digital",
    arabicTitle: "اللُّغَةُ الْعَرَبِيَّةُ فِي الْعَصْرِ الرَّقْمِيِّ",
    scenario: "Seminar & Peradaban",
    levelCode: "MUMTAZ",
    orderIndex: 1,
    lines: [
      {
        speakerAr: "الْمُحَاضِرُ",
        speakerId: "Narasumber",
        arabic: "عَلَى الرَّغْمِ مِنْ تَسَارُعِ التَّقَنِيَّةِ الْحَدِيثَةِ، فَإِنَّ اللُّغَةَ الْعَرَبِيَّةَ قَادِرَةٌ عَلَى اسْتِيعَابِ الْمَفَاهِيمِ الْعِلْمِيَّةِ.",
        transliteration: "'Alar-raghmi min tasāru'it-taqaniyyatil-ḥadītsati, fa'innal-lughatal-'arabiyyata qādiratun 'alas-tī'ābil-mafāhīmil-'ilmiyyati.",
        translationId: "Meskipun teknologi modern melaju pesat, bahasa Arab tetap mampu menyerap berbagai konsep ilmiah.",
      },
      {
        speakerAr: "الْبَاحِثُ",
        speakerId: "Peneliti",
        arabic: "أَتَّفِقُ مَعَكُمْ، فَالْجَمْعُ بَيْنَ الْأَصَالَةِ وَالْمُعَاصَرَةِ يُعَزِّزُ مَكَانَةَ اللُّغَةِ فِي الْمُجْتَمَعِ الْمَعْرِفِيِّ.",
        transliteration: "Attafiqu ma'akum, fal-jam'u baynal-aṣālati wal-mu'āṣarati yu'azzizu makānatal-lughati fil-mujtama'il-ma'rifiyyi.",
        translationId: "Saya sependapat dengan Anda, memadukan keaslian tradisi dan kemodernan akan memperkukuh kedudukan bahasa dalam masyarakat berbasis pengetahuan.",
      },
    ],
    keyVocab: [
      { arabic: "اِسْتِيعَابٌ", meaningId: "Menyerap / Mencakup" },
      { arabic: "الْأَصَالَةُ وَالْمُعَاصَرَةُ", meaningId: "Keaslian tradisi & kemodernan" },
      { arabic: "يُعَزِّزُ", meaningId: "Memperkuat / Memperkukuh" },
    ],
    questions: [
      {
        id: "q1",
        questionText: "Apa kunci memperkukuh kedudukan bahasa Arab menurut peneliti?",
        options: [
          { id: "a", text: "Menolak seluruh teknologi" },
          { id: "b", text: "Memadukan keaslian tradisi (ashalah) dan kemodernan (mu'asharah)" },
          { id: "c", text: "Mengganti huruf Arab dengan huruf Latin" },
        ],
        correctKey: "b",
      },
    ],
  },
];

export const ANTONYM_PAIRS_PLAIN: Array<[string, string]> = [
  ["كبير", "صغير"],
  ["طويل", "قصير"],
  ["جديد", "قديم"],
  ["سهل", "صعب"],
  ["كثير", "قليل"],
  ["قريب", "بعيد"],
  ["حار", "بارد"],
  ["قوي", "ضعيف"],
  ["غني", "فقير"],
  ["سعيد", "حزين"],
  ["صدق", "كذب"],
  ["عدل", "ظلم"],
];
