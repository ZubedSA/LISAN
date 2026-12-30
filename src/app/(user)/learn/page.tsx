import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  BookText,
  GitBranch,
  Headphones,
  MessageSquare,
  MessagesSquare,
  Puzzle,
  Repeat,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArabicText } from "@/components/ui/arabic-text";
import { Badge } from "@/components/ui/badge";

const MODULES = [
  {
    href: "/learn/mufradat",
    title: "Mufradat",
    arabic: "المفردات",
    description: "Tantangan harian 10 kosakata baru lengkap dengan kartu belajar, mode gundul, dan evaluasi 5 tipe soal.",
    icon: BookOpen,
    badge: "Target Harian",
  },
  {
    href: "/learn/murajaah",
    title: "Muraja'ah",
    arabic: "المراجعة",
    description: "Pengulangan adaptif berbasis spaced repetition agar kosakata bertahan di memori jangka panjang.",
    icon: Repeat,
    badge: "Spaced Repetition",
  },
  {
    href: "/learn/tarkib",
    title: "Pola & Susun Kalimat",
    arabic: "التركيب والقوالب",
    description: "Pelajari pola kalimat siap pakai (Qawālib) dan latih menyusun potongan kata menjadi kalimat Arab yang tepat.",
    icon: Puzzle,
    badge: "Chunking",
  },
  {
    href: "/learn/hiwar",
    title: "Dialog Situasional",
    arabic: "الحوار",
    description: "Comprehensible Input dalam skenario nyata (bandara, pasar, masjid, kampus, RS) dengan latihan bermain peran.",
    icon: MessagesSquare,
    badge: "Kontekstual",
  },
  {
    href: "/learn/istima",
    title: "Istima'",
    arabic: "الاستماع",
    description: "Latihan menyimak audio percakapan dan kalimat Arab dengan kontrol kecepatan serta transkrip tersembunyi.",
    icon: Headphones,
    badge: "Menyimak",
  },
  {
    href: "/learn/kalam",
    title: "Kalam & Shadowing",
    arabic: "الكلام والتقليد",
    description: "Latihan pelafalan dengan Mode Shadowing (Loop, Putar & Rekam serentak, serta Blind Shadowing).",
    icon: MessageSquare,
    badge: "Shadowing",
  },
  {
    href: "/learn/qiraah",
    title: "Qira'ah & Teks Gundul",
    arabic: "القراءة",
    description: "Latihan membaca teks Arab berharakat maupun tanpa harakat (ketuk kata untuk mengintip harakat).",
    icon: BookText,
    badge: "Membaca",
  },
];

export default function LearnHubPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Modul Pembelajaran</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Pilih metode latihan bahasa Arab hari ini. Kamus &amp; Peta Akar Kata kini menyatu di menu Kosakata.
          </p>
        </div>
        <Link
          href="/vocabulary?tab=akar"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--brand-primary)] hover:bg-[var(--bg-muted)] transition-colors"
        >
          <GitBranch className="h-3.5 w-3.5" />
          Buka Peta Akar Kata
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link key={mod.href} href={mod.href}>
              <Card className="h-full hover:border-[var(--brand-primary)]/50 transition-colors flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-secondary-soft)] text-[var(--brand-primary)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="outline">{mod.badge}</Badge>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <CardTitle className="text-lg">{mod.title}</CardTitle>
                    <ArabicText size="sm" className="text-lg text-[var(--brand-primary)]">
                      {mod.arabic}
                    </ArabicText>
                  </div>
                  <CardDescription className="pt-1 leading-relaxed">
                    {mod.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)]">
                    Buka Modul <ArrowRight className="h-4 w-4" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
