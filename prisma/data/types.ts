import type { PartOfSpeech } from "@prisma/client";

export interface VocabSeedItem {
  arabic: string;
  transliteration: string;
  meaningId: string;
  partOfSpeech: PartOfSpeech;
  levelCode: "MUBTADI" | "ASASI" | "MUTAWASSITH" | "MUTAQADDIM" | "MUMTAZ";
  categorySlug: string;
  singularForm?: string;
  pluralForm?: string;
  exampleAr?: string;
  exampleId?: string;
}
