import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { LEARNING_LEVELS } from "../src/lib/constants";
import { stripArabicHarakat } from "../src/lib/utils";
import { VOCAB_PART_1 } from "./data/vocab-part1";
import { VOCAB_PART_2 } from "./data/vocab-part2";
import { VOCAB_PART_3 } from "./data/vocab-part3";
import { VOCAB_PART_4 } from "./data/vocab-part4";
import { VOCAB_PART_5 } from "./data/vocab-part5";
import { VOCAB_PART_6 } from "./data/vocab-part6";
import { VOCAB_PART_7 } from "./data/vocab-part7";
import { ARABIC_ROOT_CATALOG } from "../src/features/roots/root-families";
import {
  ANTONYM_PAIRS_PLAIN,
  SENTENCE_PATTERNS_SEED,
  SITUATIONAL_DIALOGUES_SEED,
} from "./data/methods-seed";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding LISAN database (1000+ mufradat & 5-level curriculum)...");

  const userRole = await prisma.role.upsert({
    where: { name: "USER" },
    update: {},
    create: { name: "USER", description: "Pelajar LISAN" },
  });
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN", description: "Administrator LISAN" },
  });

  const levelMap = new Map<string, string>();
  for (const lvl of LEARNING_LEVELS) {
    const record = await prisma.learningLevel.upsert({
      where: { code: lvl.code },
      update: {
        order: lvl.order,
        nameArabic: lvl.nameArabic,
        nameLatin: lvl.nameLatin,
        nameId: lvl.nameId,
        description: lvl.description,
        minScore: lvl.minScore,
        maxScore: lvl.maxScore,
      },
      create: { ...lvl },
    });
    levelMap.set(lvl.code, record.id);
  }

  const categoriesData = [
    { slug: "salam-perkenalan", nameId: "Salam & Perkenalan", nameArabic: "التَّحِيَّةُ وَالتَّعَارُفُ", orderIndex: 1 },
    { slug: "keluarga", nameId: "Keluarga", nameArabic: "الأُسْرَةُ", orderIndex: 2 },
    { slug: "pendidikan", nameId: "Pendidikan & Ilmu", nameArabic: "التَّعْلِيمُ", orderIndex: 3 },
    { slug: "aktivitas-harian", nameId: "Aktivitas Sehari-hari", nameArabic: "الأَعْمَالُ اليَوْمِيَّةُ", orderIndex: 4 },
    { slug: "ibadah", nameId: "Ibadah & Akhlak", nameArabic: "العِبَادَةُ وَالأَخْلَاقُ", orderIndex: 5 },
    { slug: "alam-lingkungan", nameId: "Alam & Lingkungan", nameArabic: "الطَّبِيعَةُ وَالْبِيئَةُ", orderIndex: 6 },
    { slug: "sosial-masyarakat", nameId: "Sosial & Masyarakat", nameArabic: "الْمُجْتَمَعُ", orderIndex: 7 },
    { slug: "kesehatan-tubuh", nameId: "Kesehatan & Tubuh", nameArabic: "الصِّحَّةُ وَالْجِسْمُ", orderIndex: 8 },
    { slug: "ekonomi-pekerjaan", nameId: "Ekonomi & Pekerjaan", nameArabic: "الِاقْتِصَادُ وَالْعَمَلُ", orderIndex: 9 },
    { slug: "waktu-angka", nameId: "Waktu & Angka", nameArabic: "الْوَقْتُ وَالأَعْدَادُ", orderIndex: 10 },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const c = await prisma.vocabularyCategory.upsert({
      where: { slug: cat.slug },
      update: { nameId: cat.nameId, nameArabic: cat.nameArabic, orderIndex: cat.orderIndex },
      create: cat,
    });
    categoryMap.set(cat.slug, c.id);
  }

  // Combine all 1,000+ high-frequency vocabulary items
  const allVocab = [
    ...VOCAB_PART_1,
    ...VOCAB_PART_2,
    ...VOCAB_PART_3,
    ...VOCAB_PART_4,
    ...VOCAB_PART_5,
    ...VOCAB_PART_6,
    ...VOCAB_PART_7,
  ];

  // Fetch existing vocabulary in 1 query for fast idempotent batching
  const existingVocabs = await prisma.vocabulary.findMany({
    select: { arabic: true, levelId: true },
  });
  const existingKeys = new Set(existingVocabs.map((v) => `${v.arabic}::${v.levelId}`));

  const toInsert = [];
  const seenInBatch = new Set<string>();

  for (let i = 0; i < allVocab.length; i++) {
    const v = allVocab[i];
    const levelId = levelMap.get(v.levelCode);
    const categoryId = categoryMap.get(v.categorySlug);
    if (!levelId || !categoryId) continue;

    const key = `${v.arabic}::${levelId}`;
    if (existingKeys.has(key) || seenInBatch.has(key)) continue;
    seenInBatch.add(key);

    toInsert.push({
      arabic: v.arabic,
      arabicPlain: stripArabicHarakat(v.arabic),
      transliteration: v.transliteration,
      meaningId: v.meaningId,
      partOfSpeech: v.partOfSpeech,
      singularForm: v.singularForm ?? null,
      pluralForm: v.pluralForm ?? null,
      levelId,
      categoryId,
      frequencyRank: i + 1,
    });
  }

  if (toInsert.length > 0) {
    const BATCH_SIZE = 200;
    for (let i = 0; i < toInsert.length; i += BATCH_SIZE) {
      const chunk = toInsert.slice(i, i + BATCH_SIZE);
      await prisma.vocabulary.createMany({
        data: chunk,
        skipDuplicates: true,
      });
    }
    console.log(`Inserted ${toInsert.length} new vocabulary items.`);
  } else {
    console.log("All vocabulary items already exist.");
  }

  const totalDbVocab = await prisma.vocabulary.count();
  console.log(`Total vocabulary in database: ${totalDbVocab}`);

  // Placement Test v1
  const testV1 = await prisma.placementTest.upsert({
    where: { version: 1 },
    update: {},
    create: {
      version: 1,
      title: "Placement Test Bahasa Arab LISAN v1",
      description:
        "Mengukur penguasaan kosakata, pemahaman kalimat, membaca, dan menyimak untuk menentukan level awal.",
      isActive: true,
    },
  });

  const placementQuestions = [
    { orderIndex: 1, skill: "VOCABULARY" as const, difficulty: 1, prompt: "Apa arti dari kata berikut?", arabicPrompt: "كِتَابٌ", optionsJson: [{ id: "a", text: "Buku" }, { id: "b", text: "Pena" }, { id: "c", text: "Meja" }, { id: "d", text: "Sekolah" }], correctKey: "a" },
    { orderIndex: 2, skill: "VOCABULARY" as const, difficulty: 2, prompt: "Pilih kata Arab yang berarti 'Sekolah':", optionsJson: [{ id: "a", text: "بَيْتٌ" }, { id: "b", text: "مَدْرَسَةٌ" }, { id: "c", text: "مَسْجِدٌ" }, { id: "d", text: "قَلَمٌ" }], correctKey: "b" },
    { orderIndex: 3, skill: "SENTENCE_COMPREHENSION" as const, difficulty: 2, prompt: "Apa makna kalimat berikut?", arabicPrompt: "أَذْهَبُ إِلَى الْمَدْرَسَةِ صَبَاحًا", optionsJson: [{ id: "a", text: "Saya pulang dari rumah malam hari" }, { id: "b", text: "Saya pergi ke sekolah di pagi hari" }, { id: "c", text: "Saya membaca buku di perpustakaan" }, { id: "d", text: "Saya menulis dengan pena baru" }], correctKey: "b" },
    { orderIndex: 4, skill: "READING" as const, difficulty: 2, prompt: "Berdasarkan bacaan singkat: di mana rumah kami berada?", arabicPrompt: "بَيْتُنَا قَرِيبٌ مِنَ الْمَسْجِدِ", optionsJson: [{ id: "a", text: "Jauh dari pasar" }, { id: "b", text: "Dekat dari masjid" }, { id: "c", text: "Di sebelah sekolah" }, { id: "d", text: "Di tengah kota" }], correctKey: "b" },
    { orderIndex: 5, skill: "LISTENING" as const, difficulty: 1, prompt: "Dengarkan audio dan pilih arti yang sesuai:", arabicPrompt: "مَاءٌ", audioUrl: "tts://مَاءٌ", optionsJson: [{ id: "a", text: "Makanan" }, { id: "b", text: "Udara" }, { id: "c", text: "Air" }, { id: "d", text: "Api" }], correctKey: "c" },
    { orderIndex: 6, skill: "VOCABULARY" as const, difficulty: 3, prompt: "Apa arti dari kata 'تَعَاوُنٌ'?", arabicPrompt: "تَعَاوُنٌ", optionsJson: [{ id: "a", text: "Perpustakaan" }, { id: "b", text: "Kerja sama" }, { id: "c", text: "Lingkungan" }, { id: "d", text: "Keseimbangan" }], correctKey: "b" },
    { orderIndex: 7, skill: "SENTENCE_COMPREHENSION" as const, difficulty: 4, prompt: "Apa inti makna kalimat berikut?", arabicPrompt: "يُحَقِّقُ الْعَدْلُ الِاسْتِقْرَارَ فِي الْمُجْتَمَعِ", optionsJson: [{ id: "a", text: "Keadilan mewujudkan stabilitas di masyarakat" }, { id: "b", text: "Perdagangan meningkatkan ekonomi" }, { id: "c", text: "Ilmu pengetahuan berkembang di kota" }, { id: "d", text: "Pemuda menjaga kebersihan taman" }], correctKey: "a" },
    { orderIndex: 8, skill: "READING" as const, difficulty: 5, prompt: "Apa makna utama dari ungkapan berikut?", arabicPrompt: "الدَّعْوَةُ إِلَى الْخَيْرِ تَكُونُ عَلَى بَصِيرَةٍ", optionsJson: [{ id: "a", text: "Ajakan kebaikan dilakukan dengan wawasan dan ilmu" }, { id: "b", text: "Perjalanan jauh membutuhkan bekal" }, { id: "c", text: "Setiap siswa wajib membaca buku" }, { id: "d", text: "Waktu pagi baik untuk berolahraga" }], correctKey: "a" },
  ];

  for (const pq of placementQuestions) {
    await prisma.placementQuestion.upsert({
      where: { testId_orderIndex: { testId: testV1.id, orderIndex: pq.orderIndex } },
      update: {},
      create: { testId: testV1.id, ...pq },
    });
  }

  // Skill Modules
  const listeningSeeds = [
    {
      title: "Perkenalan Pagi Hari",
      description: "Dialog singkat tentang sapaan pagi dan menanyakan kabar.",
      type: "CONVERSATION" as const,
      levelCode: "MUBTADI",
      audioUrl: "tts://صَبَاحُ الْخَيْرِ، كَيْفَ حَالُكَ؟ أَنَا بِخَيْرٍ وَالْحَمْدُ لِلّٰهِ.",
      transcriptAr: "صَبَاحُ الْخَيْرِ، كَيْفَ حَالُكَ؟ أَنَا بِخَيْرٍ وَالْحَمْدُ لِلّٰهِ.",
      translationId: "Selamat pagi, bagaimana kabarmu? Saya baik-baik saja, alhamdulillah.",
      qText: "Kapan percakapan ini berlangsung?",
      qOpts: [{ id: "a", text: "Pagi hari" }, { id: "b", text: "Malam hari" }, { id: "c", text: "Siang hari" }],
      qKey: "a",
    },
    {
      title: "Di Perpustakaan Kampus",
      description: "Percakapan singkat tentang meminjam buku di perpustakaan.",
      type: "CONVERSATION" as const,
      levelCode: "MUTAWASSITH",
      audioUrl: "tts://أُرِيدُ أَنْ أَسْتَعِيرَ كِتَابًا فِي النَّحْوِ مِنَ الْمَكْتَبَةِ.",
      transcriptAr: "أُرِيدُ أَنْ أَسْتَعِيرَ كِتَابًا فِي النَّحْوِ مِنَ الْمَكْتَبَةِ.",
      translationId: "Saya ingin meminjam buku tentang ilmu nahwu dari perpustakaan.",
      qText: "Buku apa yang ingin dipinjam?",
      qOpts: [{ id: "a", text: "Buku sejarah" }, { id: "b", text: "Buku ilmu nahwu" }, { id: "c", text: "Buku matematika" }],
      qKey: "b",
    },
  ];

  for (const l of listeningSeeds) {
    const exists = await prisma.listeningMaterial.findFirst({ where: { title: l.title } });
    if (!exists) {
      await prisma.listeningMaterial.create({
        data: {
          title: l.title,
          description: l.description,
          type: l.type,
          levelId: levelMap.get(l.levelCode)!,
          audioUrl: l.audioUrl,
          transcriptAr: l.transcriptAr,
          translationId: l.translationId,
          questions: {
            create: {
              orderIndex: 1,
              questionText: l.qText,
              optionsJson: l.qOpts,
              correctKey: l.qKey,
            },
          },
        },
      });
    }
  }

  const speakingSeeds = [
    {
      title: "Mengucapkan Salam & Kabar",
      description: "Latih kelancaran mengucapkan salam dan menanyakan kabar.",
      type: "PRONUNCIATION" as const,
      levelCode: "MUBTADI",
      arabicPrompt: "السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ؟",
      transliteration: "As-salāmu 'alaikum, kayfa ḥāluka?",
      translationId: "Semoga keselamatan atas kalian, bagaimana kabarmu?",
    },
    {
      title: "Memperkenalkan Diri dan Profesi",
      description: "Latihan berbicara memperkenalkan nama dan aktivitas.",
      type: "QA" as const,
      levelCode: "ASASI",
      arabicPrompt: "اِسْمِي زَيْدٌ، أَنَا طَالِبٌ فِي الْجَامِعَةِ وَأَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ.",
      transliteration: "Ismī Zaydun, anā ṭālibun fil-jāmi'ati wa ata'allamul-lughatal-'arabiyyah.",
      translationId: "Nama saya Zaid, saya mahasiswa di universitas dan sedang belajar bahasa Arab.",
    },
  ];

  for (const s of speakingSeeds) {
    const exists = await prisma.speakingMaterial.findFirst({ where: { title: s.title } });
    if (!exists) {
      await prisma.speakingMaterial.create({
        data: {
          title: s.title,
          description: s.description,
          type: s.type,
          levelId: levelMap.get(s.levelCode)!,
          arabicPrompt: s.arabicPrompt,
          transliteration: s.transliteration,
          translationId: s.translationId,
        },
      });
    }
  }

  const readingSeeds = [
    {
      title: "Menuntut Ilmu",
      arabicTitle: "طَلَبُ الْعِلْمِ",
      levelCode: "MUBTADI",
      arabicText: "يَذْهَبُ أَحْمَدُ إِلَى الْمَدْرَسَةِ كُلَّ يَوْمٍ. هُوَ يَقْرَأُ الْكِتَابَ وَيَكْتُبُ الدَّرْسَ بِالْقَلَمِ.",
      translationId: "Ahmad pergi ke sekolah setiap hari. Ia membaca buku dan menulis pelajaran dengan pena.",
      keyVocabJson: [
        { arabic: "يَذْهَبُ", meaningId: "pergi" },
        { arabic: "الْكِتَابَ", meaningId: "buku" },
        { arabic: "الدَّرْسَ", meaningId: "pelajaran" },
      ],
      qText: "Apa yang dilakukan Ahmad di sekolah?",
      qOpts: [
        { id: "a", text: "Membaca buku dan menulis pelajaran" },
        { id: "b", text: "Bermain di lapangan" },
        { id: "c", text: "Tidur di kelas" },
      ],
      qKey: "a",
    },
    {
      title: "Menjaga Lingkungan",
      arabicTitle: "الْمُحَافَظَةُ عَلَى الْبِيئَةِ",
      levelCode: "MUTAWASSITH",
      arabicText: "التَّوَازُنُ الْبِيئِيُّ ضَرُورِيٌّ لِلْحَيَاةِ. يَجِبُ أَنْ نُحَافِظَ عَلَى نَظَافَةِ الْمَاءِ وَالْهَوَاءِ وَنَتَعَاوَنَ فِي حِمَايَةِ الطَّبِيعَةِ.",
      translationId: "Keseimbangan lingkungan sangat penting bagi kehidupan. Kita wajib menjaga kebersihan air dan udara serta bekerja sama dalam melindungi alam.",
      keyVocabJson: [
        { arabic: "التَّوَازُنُ الْبِيئِيُّ", meaningId: "keseimbangan lingkungan" },
        { arabic: "نَتَعَاوَنَ", meaningId: "kita bekerja sama" },
      ],
      qText: "Apa tanggung jawab kita menurut bacaan tersebut?",
      qOpts: [
        { id: "a", text: "Menjaga kebersihan air dan udara serta melindungi alam" },
        { id: "b", text: "Membangun gedung bertingkat" },
        { id: "c", text: "Mengabaikan kebersihan taman" },
      ],
      qKey: "a",
    },
  ];

  for (const r of readingSeeds) {
    const exists = await prisma.readingMaterial.findFirst({ where: { title: r.title } });
    if (!exists) {
      await prisma.readingMaterial.create({
        data: {
          title: r.title,
          arabicTitle: r.arabicTitle,
          levelId: levelMap.get(r.levelCode)!,
          arabicText: r.arabicText,
          translationId: r.translationId,
          keyVocabJson: r.keyVocabJson,
          questions: {
            create: {
              orderIndex: 1,
              questionText: r.qText,
              optionsJson: r.qOpts,
              correctKey: r.qKey,
            },
          },
        },
      });
    }
  }

  // Method 1: Populate Al-Isytiqaq rootLetters & Antonym VocabularyRelations
  let rootsLinked = 0;
  for (const entry of ARABIC_ROOT_CATALOG) {
    const uniquePlains = Array.from(new Set(entry.plainMembers));
    const updated = await prisma.vocabulary.updateMany({
      where: { arabicPlain: { in: uniquePlains } },
      data: { rootLetters: entry.root },
    });
    rootsLinked += updated.count;
  }
  console.log(`Linked ${rootsLinked} vocabulary items to Al-Isytiqaq roots.`);

  for (const [plainA, plainB] of ANTONYM_PAIRS_PLAIN) {
    const [wordA, wordB] = await Promise.all([
      prisma.vocabulary.findFirst({ where: { arabicPlain: plainA }, select: { id: true } }),
      prisma.vocabulary.findFirst({ where: { arabicPlain: plainB }, select: { id: true } }),
    ]);
    if (wordA && wordB && wordA.id !== wordB.id) {
      await prisma.vocabularyRelation.upsert({
        where: {
          sourceId_targetId_type: {
            sourceId: wordA.id,
            targetId: wordB.id,
            type: "ANTONYM",
          },
        },
        update: {},
        create: {
          sourceId: wordA.id,
          targetId: wordB.id,
          type: "ANTONYM",
        },
      });
    }
  }

  // Method 2: Seed Sentence Patterns (Qawalib & Tarkib)
  for (const pat of SENTENCE_PATTERNS_SEED) {
    await prisma.sentencePattern.upsert({
      where: { slug: pat.slug },
      update: {
        patternArabic: pat.patternArabic,
        patternTranslit: pat.patternTranslit,
        patternMeaningId: pat.patternMeaningId,
        usageNotes: pat.usageNotes,
        levelId: levelMap.get(pat.levelCode)!,
        examplesJson: pat.examples,
        orderIndex: pat.orderIndex,
      },
      create: {
        slug: pat.slug,
        patternArabic: pat.patternArabic,
        patternTranslit: pat.patternTranslit,
        patternMeaningId: pat.patternMeaningId,
        usageNotes: pat.usageNotes,
        levelId: levelMap.get(pat.levelCode)!,
        examplesJson: pat.examples,
        orderIndex: pat.orderIndex,
      },
    });
  }
  console.log(`Seeded ${SENTENCE_PATTERNS_SEED.length} Tarkib sentence patterns.`);

  // Method 5: Seed Situational Dialogues (Al-Hiwar / Comprehensible Input)
  for (const dlg of SITUATIONAL_DIALOGUES_SEED) {
    await prisma.situationalDialogue.upsert({
      where: { slug: dlg.slug },
      update: {
        title: dlg.title,
        arabicTitle: dlg.arabicTitle,
        scenario: dlg.scenario,
        levelId: levelMap.get(dlg.levelCode)!,
        linesJson: dlg.lines,
        keyVocabJson: dlg.keyVocab,
        questionsJson: dlg.questions,
        orderIndex: dlg.orderIndex,
      },
      create: {
        slug: dlg.slug,
        title: dlg.title,
        arabicTitle: dlg.arabicTitle,
        scenario: dlg.scenario,
        levelId: levelMap.get(dlg.levelCode)!,
        linesJson: dlg.lines,
        keyVocabJson: dlg.keyVocab,
        questionsJson: dlg.questions,
        orderIndex: dlg.orderIndex,
      },
    });
  }
  console.log(`Seeded ${SITUATIONAL_DIALOGUES_SEED.length} Situational Dialogues.`);

  // Achievements
  const achievements = [
    { code: "FIRST_DAY", title: "Langkah Pertama", description: "Menyelesaikan hari pertama belajar di LISAN.", xpReward: 10, threshold: 1, category: "STREAK" },
    { code: "STREAK_7", title: "Istiqamah 7 Hari", description: "Belajar konsisten selama 7 hari berturut-turut.", xpReward: 50, threshold: 7, category: "STREAK" },
    { code: "STREAK_30", title: "Muhafizh 30 Hari", description: "Belajar konsisten selama 30 hari berturut-turut.", xpReward: 150, threshold: 30, category: "STREAK" },
    { code: "WORDS_100", title: "100 Mufradat", description: "Mempelajari 100 kosakata bahasa Arab.", xpReward: 50, threshold: 100, category: "VOCABULARY" },
    { code: "WORDS_500", title: "500 Mufradat Dikuasai", description: "Menguasai 500 kosakata bahasa Arab.", xpReward: 200, threshold: 500, category: "VOCABULARY" },
  ];

  for (const ach of achievements) {
    await prisma.achievement.upsert({
      where: { code: ach.code },
      update: ach,
      create: ach,
    });
  }

  // Admin account
  const adminEmail = "admin@lisan.app";
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hash = await bcrypt.hash("AdminLisan123!", 12);
    await prisma.user.create({
      data: {
        name: "Admin LISAN",
        email: adminEmail,
        passwordHash: hash,
        status: "ACTIVE",
        roles: {
          create: [{ roleId: adminRole.id }, { roleId: userRole.id }],
        },
        profile: {
          create: {
            displayName: "Admin LISAN",
            placementCompleted: true,
            currentLevelId: levelMap.get("MUBTADI")!,
          },
        },
        settings: { create: {} },
        statistics: { create: {} },
      },
    });
  }

  console.log("LISAN seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
