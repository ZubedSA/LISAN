export interface ArabicRootCatalogEntry {
  root: string;
  firstLetter: string;
  coreMeaningId: string;
  plainMembers: string[];
}

/**
 * 68 High-yield Arabic roots (Al-Isytiqaq) linking hundreds of words in LISAN's 1,067+ vocabulary.
 */
export const ARABIC_ROOT_CATALOG: ArabicRootCatalogEntry[] = [
  {
    root: "ك - ت - ب",
    firstLetter: "ك",
    coreMeaningId: "Menulis, mencatat, dan membukukan",
    plainMembers: ["كتاب", "كتب", "يكتب", "كاتب", "مكتب", "مكتبة", "كتابة"],
  },
  {
    root: "ع - ل - م",
    firstLetter: "ع",
    coreMeaningId: "Pengetahuan, ilmu, dan pengajaran",
    plainMembers: ["علم", "معلم", "عالم", "تعلم", "يتعلم", "علم", "تعليم", "معلومة"],
  },
  {
    root: "د - ر - س",
    firstLetter: "د",
    coreMeaningId: "Mempelajari, mengkaji, dan tempat belajar",
    plainMembers: ["درس", "مدرسة"],
  },
  {
    root: "ق - ر - أ",
    firstLetter: "ق",
    coreMeaningId: "Membaca dan menghimpun bacaan",
    plainMembers: ["قرأ", "يقرأ", "قرآن", "قراءة", "استقراء"],
  },
  {
    root: "ع - م - ل",
    firstLetter: "ع",
    coreMeaningId: "Bekerja, berbuat, dan mempraktikkan",
    plainMembers: ["عمل", "عامل", "استعمل", "ورشة عمل"],
  },
  {
    root: "س - ل - م",
    firstLetter: "س",
    coreMeaningId: "Keselamatan, kedamaian, dan kepasrahan",
    plainMembers: ["سلام", "إسلام", "سلم", "استلم"],
  },
  {
    root: "ص - ل - ح",
    firstLetter: "ص",
    coreMeaningId: "Kebaikan, kelayakan, dan perbaikan",
    plainMembers: ["أصلح", "إصلاح", "مصالحة", "اصطلاح", "مصطلح"],
  },
  {
    root: "ح - ك - م",
    firstLetter: "ح",
    coreMeaningId: "Kebijaksanaan, keputusan, dan pemerintahan",
    plainMembers: ["حكمة", "حكومة"],
  },
  {
    root: "ج - م - ع",
    firstLetter: "ج",
    coreMeaningId: "Menghimpun, berkumpul, dan menyatukan",
    plainMembers: ["مجتمع", "اجتمع", "جامعة", "جمع", "جمعية", "الجمعة", "إجماع"],
  },
  {
    root: "ف - ك - ر",
    firstLetter: "ف",
    coreMeaningId: "Berpikir, merenung, dan gagasan",
    plainMembers: ["فكر", "فكرة", "تفكير", "تفكر"],
  },
  {
    root: "ح - ف - ظ",
    firstLetter: "ح",
    coreMeaningId: "Menjaga, menghafal, dan memelihara",
    plainMembers: ["حفظ", "حافظ", "محفظة", "محافظة"],
  },
  {
    root: "ش - ر - ك",
    firstLetter: "ش",
    coreMeaningId: "Berbagi, bersekutu, dan berpartisipasi",
    plainMembers: ["شارك", "شركة"],
  },
  {
    root: "ص - د - ق",
    firstLetter: "ص",
    coreMeaningId: "Kejujuran, kebenaran, dan ketulusan",
    plainMembers: ["صديق", "صدق", "صدقة"],
  },
  {
    root: "س - ف - ر",
    firstLetter: "س",
    coreMeaningId: "Perjalanan dan keterbukaan",
    plainMembers: ["سفر", "سافر", "سفير", "جواز سفر"],
  },
  {
    root: "ن - ظ - ر",
    firstLetter: "ن",
    coreMeaningId: "Memandang, mengamati, dan menimbang",
    plainMembers: ["نظر", "انتظر", "نظارة", "نظرية"],
  },
  {
    root: "ف - ه - م",
    firstLetter: "ف",
    coreMeaningId: "Memahami dan menangkap makna",
    plainMembers: ["فهم", "مفهوم"],
  },
  {
    root: "ح - س - ب",
    firstLetter: "ح",
    coreMeaningId: "Menghitung dan memperhitungkan",
    plainMembers: ["حاسوب", "حساب", "محاسب"],
  },
  {
    root: "خ - ر - ج",
    firstLetter: "خ",
    coreMeaningId: "Keluar dan mengeluarkan",
    plainMembers: ["خرج", "خارج", "مخرج", "تخرج", "خريج"],
  },
  {
    root: "د - خ - ل",
    firstLetter: "د",
    coreMeaningId: "Masuk dan bagian dalam",
    plainMembers: ["دخل", "داخل", "مدخل"],
  },
  {
    root: "ص - ن - ع",
    firstLetter: "ص",
    coreMeaningId: "Membuat, merakit, dan memproduksi",
    plainMembers: ["صنع", "مصنع"],
  },
  {
    root: "ش - ه - د",
    firstLetter: "ش",
    coreMeaningId: "Menyaksikan dan memberi kesaksian",
    plainMembers: ["شهادة", "مشهور"],
  },
  {
    root: "ح - م - د",
    firstLetter: "ح",
    coreMeaningId: "Memuji dengan tulus",
    plainMembers: ["حمد", "مدح"],
  },
  {
    root: "غ - ف - ر",
    firstLetter: "غ",
    coreMeaningId: "Menutupi kesalahan dan mengampuni",
    plainMembers: ["مغفرة", "استغفر"],
  },
  {
    root: "ق - و - م",
    firstLetter: "ق",
    coreMeaningId: "Tegak, berdiri, dan menilai lurus",
    plainMembers: ["قام", "قيمة", "تقييم", "تقويم"],
  },
  {
    root: "ب - ي - ن",
    firstLetter: "ب",
    coreMeaningId: "Kejelasan dan keterpisahan",
    plainMembers: ["بين", "بيان", "بيانات"],
  },
  {
    root: "و - ص - ل",
    firstLetter: "و",
    coreMeaningId: "Sampai, tersambung, dan terhubung",
    plainMembers: ["وصل", "اتصل"],
  },
  {
    root: "ح - ل - ل",
    firstLetter: "ح",
    coreMeaningId: "Mengurai ikatan, solusi, dan halal",
    plainMembers: ["حلال", "حل", "حلل", "تحليل"],
  },
  {
    root: "ن - ظ - م",
    firstLetter: "ن",
    coreMeaningId: "Keteraturan, susunan, dan sistem",
    plainMembers: ["نظم", "نظام"],
  },
  {
    root: "ن - ظ - ف",
    firstLetter: "ن",
    coreMeaningId: "Kebersihan dan kesucian",
    plainMembers: ["نظيف", "نظف"],
  },
  {
    root: "ذ - ه - ب",
    firstLetter: "ذ",
    coreMeaningId: "Pergi dan berangkat",
    plainMembers: ["ذهب", "يذهب"],
  },
  {
    root: "ج - ل - س",
    firstLetter: "ج",
    coreMeaningId: "Duduk dan bermajelis",
    plainMembers: ["جلس", "يجلس", "مجلس"],
  },
  {
    root: "ف - ت - ح",
    firstLetter: "ف",
    coreMeaningId: "Membuka dan alat pembuka",
    plainMembers: ["فتح", "مفتاح", "مفتوح", "مفتاحي"],
  },
  {
    root: "غ - ل - ق",
    firstLetter: "غ",
    coreMeaningId: "Menutup dan mengunci",
    plainMembers: ["أغلق", "مغلق"],
  },
  {
    root: "غ - س - ل",
    firstLetter: "غ",
    coreMeaningId: "Mencuci dan membersihkan dengan air",
    plainMembers: ["غسل", "غسالة"],
  },
  {
    root: "ط - ب - خ",
    firstLetter: "ط",
    coreMeaningId: "Memasak dan mengolah makanan",
    plainMembers: ["طبخ", "مطبخ", "طباخ"],
  },
  {
    root: "ط - ب - ب",
    firstLetter: "ط",
    coreMeaningId: "Pengobatan dan kedokteran",
    plainMembers: ["طبيب"],
  },
  {
    root: "م - ر - ض",
    firstLetter: "م",
    coreMeaningId: "Sakit dan perawatan orang sakit",
    plainMembers: ["مريض", "مرض", "ممرضة"],
  },
  {
    root: "ع - ل - ج",
    firstLetter: "ع",
    coreMeaningId: "Mengobati dan menangani masalah",
    plainMembers: ["علاج", "عالج"],
  },
  {
    root: "ت - ج - ر",
    firstLetter: "ت",
    coreMeaningId: "Berdagang dan perniagaan",
    plainMembers: ["تاجر", "تجارة", "متجر"],
  },
  {
    root: "ب - ي - ع",
    firstLetter: "ب",
    coreMeaningId: "Menjual dan transaksi",
    plainMembers: ["باع", "بائع"],
  },
  {
    root: "ش - ر - ي",
    firstLetter: "ش",
    coreMeaningId: "Membeli dan memperoleh barang",
    plainMembers: ["اشترى", "مشتر"],
  },
  {
    root: "س - أ - ل",
    firstLetter: "س",
    coreMeaningId: "Bertanya, meminta, dan pertanggungjawaban",
    plainMembers: ["سأل", "سؤال", "مسؤولية"],
  },
  {
    root: "ج - و - ب",
    firstLetter: "ج",
    coreMeaningId: "Menjawab dan merespons",
    plainMembers: ["أجاب", "جواب"],
  },
  {
    root: "ك - ل - م",
    firstLetter: "ك",
    coreMeaningId: "Kata, ucapan, dan pembicaraan",
    plainMembers: ["كلمة", "تكلم"],
  },
  {
    root: "ح - د - ث",
    firstLetter: "ح",
    coreMeaningId: "Peristiwa baru, percakapan, dan hadits",
    plainMembers: ["تحدث", "حديث", "محادثة"],
  },
  {
    root: "س - م - ع",
    firstLetter: "س",
    coreMeaningId: "Mendengar dan menyimak",
    plainMembers: ["سمع", "يستمع", "استمع", "استماع", "سماعة"],
  },
  {
    root: "ق - و - ل",
    firstLetter: "ق",
    coreMeaningId: "Berkata dan tulisan pendapat",
    plainMembers: ["قال", "مقال"],
  },
  {
    root: "ح - ب - ب",
    firstLetter: "ح",
    coreMeaningId: "Mencintai dan kasih sayang",
    plainMembers: ["أحب", "محبة"],
  },
  {
    root: "ص - ب - ر",
    firstLetter: "ص",
    coreMeaningId: "Menahan diri dan bersabar",
    plainMembers: ["صبر"],
  },
  {
    root: "ش - ك - ر",
    firstLetter: "ش",
    coreMeaningId: "Berterima kasih dan bersyukur",
    plainMembers: ["شكرا", "شكر"],
  },
  {
    root: "ت - و - ب",
    firstLetter: "ت",
    coreMeaningId: "Kembali kepada kebenaran (tobat)",
    plainMembers: ["توبة", "تاب"],
  },
  {
    root: "ذ - ك - ر",
    firstLetter: "ذ",
    coreMeaningId: "Mengingat, menyebut, dan pengingat",
    plainMembers: ["تذكر", "ذكر", "تذكرة", "مذكر"],
  },
  {
    root: "ص - ل - و",
    firstLetter: "ص",
    coreMeaningId: "Doa dan ibadah shalat",
    plainMembers: ["صلاة", "صلى"],
  },
  {
    root: "ص - و - م",
    firstLetter: "ص",
    coreMeaningId: "Menahan diri dan berpuasa",
    plainMembers: ["صوم", "صام"],
  },
  {
    root: "د - ع - و",
    firstLetter: "د",
    coreMeaningId: "Memanggil, mengajak, dan berdoa",
    plainMembers: ["دعاء", "دعا"],
  },
  {
    root: "س - ج - د",
    firstLetter: "س",
    coreMeaningId: "Bersujud dan tempat sujud",
    plainMembers: ["سجد", "مسجد", "سجادة"],
  },
  {
    root: "ب - ن - ي",
    firstLetter: "ب",
    coreMeaningId: "Membangun dan bangunan",
    plainMembers: ["بنى", "مبنى", "ابن", "بنت"],
  },
  {
    root: "ق - د - م",
    firstLetter: "ق",
    coreMeaningId: "Maju, terdahulu, dan menyajikan",
    plainMembers: ["قديم", "تقدم", "قدم", "مقدمة"],
  },
  {
    root: "ط - و - ر",
    firstLetter: "ط",
    coreMeaningId: "Perkembangan dan tahapan kemajuan",
    plainMembers: ["طور", "تطور"],
  },
  {
    root: "ن - ج - ح",
    firstLetter: "ن",
    coreMeaningId: "Keberhasilan dan kelulusan",
    plainMembers: ["نجح", "نجاح"],
  },
  {
    root: "م - ت - ح",
    firstLetter: "م",
    coreMeaningId: "Menguji kemampuan (ujian)",
    plainMembers: ["امتحن", "امتحان"],
  },
  {
    root: "خ - ط - ط",
    firstLetter: "خ",
    coreMeaningId: "Menggaris, merencanakan, dan naskah",
    plainMembers: ["خطط", "خطة", "تخطيط", "مخطوطة"],
  },
  {
    root: "ق - ر - ر",
    firstLetter: "ق",
    coreMeaningId: "Ketetapan, keputusan, dan stabilitas",
    plainMembers: ["قرر", "استقرار"],
  },
  {
    root: "خ - ي - ر",
    firstLetter: "خ",
    coreMeaningId: "Kebaikan dan memilih yang terbaik",
    plainMembers: ["خير", "اختار"],
  },
  {
    root: "ب - ح - ث",
    firstLetter: "ب",
    coreMeaningId: "Mencari, menggali, dan meneliti",
    plainMembers: ["بحث", "باحث"],
  },
  {
    root: "غ - ي - ر",
    firstLetter: "غ",
    coreMeaningId: "Perubahan dan pergantian",
    plainMembers: ["تغير", "غير", "تغيير"],
  },
  {
    root: "ع - و - ن",
    firstLetter: "ع",
    coreMeaningId: "Pertolongan dan saling membantu",
    plainMembers: ["تعاون"],
  },
  {
    root: "د - ر - ب",
    firstLetter: "د",
    coreMeaningId: "Melatih dan pembiasaan keterampilan",
    plainMembers: ["تدريب", "مدرب"],
  },
];

export interface RootFamilyWord {
  id: string;
  arabic: string;
  transliteration: string;
  meaningId: string;
  partOfSpeech: string;
  audioUrl?: string | null;
  levelName?: string;
  levelOrder?: number;
  masteryStatus?: string;
  isFavorite?: boolean;
}

export interface RootFamilyGroup {
  root: string;
  firstLetter: string;
  coreMeaningId: string;
  words: RootFamilyWord[];
}

export interface RootQuizQuestion {
  id: string;
  prompt: string;
  arabicWord: string;
  options: Array<{ id: string; text: string; arabicText?: string }>;
  correctKey: string;
  explanation: string;
}

export function getRootCoreMeaning(root: string): string {
  return (
    ARABIC_ROOT_CATALOG.find((r) => r.root === root)?.coreMeaningId ||
    "Keluarga kata seakar (Isytiqaq)"
  );
}

export function getRootFirstLetter(root: string): string {
  const found = ARABIC_ROOT_CATALOG.find((r) => r.root === root);
  if (found) return found.firstLetter;
  return root.trim().charAt(0) || "أ";
}

/**
 * Generates deterministic, varied root-family quiz questions from available DB root families.
 */
export function generateRootQuizQuestions(
  families: RootFamilyGroup[],
  maxQuestions = 6
): RootQuizQuestion[] {
  const validFamilies = families.filter((f) => f.words.length >= 2);
  if (validFamilies.length < 4) return [];

  const questions: RootQuizQuestion[] = [];

  for (let i = 0; i < Math.min(maxQuestions, validFamilies.length); i++) {
    const targetFamily = validFamilies[i];
    const sampleWord = targetFamily.words[0];
    const siblingWord = targetFamily.words[1];

    const distractorFamilies = validFamilies
      .filter((f) => f.root !== targetFamily.root)
      .slice(0, 3);

    if (i % 2 === 0) {
      const options = [
        { id: targetFamily.root, text: targetFamily.coreMeaningId, arabicText: targetFamily.root },
        ...distractorFamilies.map((df) => ({
          id: df.root,
          text: df.coreMeaningId,
          arabicText: df.root,
        })),
      ].sort((a, b) => a.id.localeCompare(b.id));

      questions.push({
        id: `rq-root-${i}-${sampleWord.id}`,
        prompt: `Manakah akar kata (al-jidzr) dari kosakata "${sampleWord.meaningId}" berikut?`,
        arabicWord: sampleWord.arabic,
        options,
        correctKey: targetFamily.root,
        explanation: `Kata ${sampleWord.arabic} (${sampleWord.meaningId}) berasal dari akar "${targetFamily.root}" yang bermakna dasar: ${targetFamily.coreMeaningId}.`,
      });
    } else {
      const options = [
        {
          id: siblingWord.id,
          text: `${siblingWord.meaningId} (${siblingWord.transliteration})`,
          arabicText: siblingWord.arabic,
        },
        ...distractorFamilies.map((df) => {
          const w = df.words[0];
          return {
            id: w.id,
            text: `${w.meaningId} (${w.transliteration})`,
            arabicText: w.arabic,
          };
        }),
      ].sort((a, b) => a.id.localeCompare(b.id));

      questions.push({
        id: `rq-sib-${i}-${sampleWord.id}`,
        prompt: `Kata manakah yang satu akar kata (${targetFamily.root}) dengan kata berikut?`,
        arabicWord: sampleWord.arabic,
        options,
        correctKey: siblingWord.id,
        explanation: `${sampleWord.arabic} (${sampleWord.meaningId}) dan ${siblingWord.arabic} (${siblingWord.meaningId}) sama-sama berasal dari akar "${targetFamily.root}".`,
      });
    }
  }

  return questions;
}
