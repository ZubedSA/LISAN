import Link from "next/link";
import { ArrowRight, BookOpen, Headphones, MessageSquare, Repeat, Sparkles } from "lucide-react";
import { ArabicText } from "@/components/ui/arabic-text";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LEARNING_LEVELS } from "@/lib/constants";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
      {/* Header */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-white dark:text-[#111B17] font-bold">
              ل
            </div>
            <span className="text-lg font-bold tracking-tight">LISAN</span>
            <ArabicText size="sm" className="text-sm text-[var(--brand-primary)]">
              لِسَانٌ
            </ArabicText>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-2"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-medium text-white dark:text-[#111B17] hover:bg-[var(--brand-primary-hover)] transition-colors"
            >
              Mulai Belajar
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-secondary-soft)] px-3.5 py-1 text-xs font-medium text-[var(--brand-primary)] mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Platform Pembelajaran Bahasa Arab Sistematis &amp; Adaptif</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.15]">
              Kuasai Bahasa Arab secara{" "}
              <span className="text-[var(--brand-primary)]">bertahap</span> dan{" "}
              <span className="text-[var(--brand-primary)]">terukur</span>.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              LISAN (<ArabicText size="sm" className="text-base inline">لِسَانٌ</ArabicText>) membantu pemula hingga mahir membangun kemampuan bahasa Arab menyeluruh—mulai dari 10 kosakata harian, Istima&apos;, Kalam, Qira&apos;ah, hingga Muraja&apos;ah berbasis spaced repetition.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 py-3 text-sm font-semibold text-white dark:text-[#111B17] hover:bg-[var(--brand-primary-hover)] transition-colors"
              >
                <span>Daftar &amp; Ikuti Placement Test</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-3 text-sm font-semibold hover:bg-[var(--bg-muted)] transition-colors"
              >
                Sudah Punya Akun
              </Link>
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-14">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h2 className="text-xl font-semibold tracking-tight mb-8">
              Lima Pilar Pembelajaran LISAN
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5">
                <BookOpen className="h-5 w-5 text-[var(--brand-primary)] mb-3" />
                <h3 className="font-semibold">Mufradat Harian</h3>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Target terukur 10 kosakata baru setiap hari lengkap dengan harakat, contoh kalimat, dan evaluasi aktif.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5">
                <Repeat className="h-5 w-5 text-[var(--brand-primary)] mb-3" />
                <h3 className="font-semibold">Muraja&apos;ah Adaptif</h3>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Penjadwalan pengulangan cerdas (spaced repetition) agar kosakata tidak mudah terlupakan.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5">
                <Headphones className="h-5 w-5 text-[var(--brand-primary)] mb-3" />
                <h3 className="font-semibold">Istima&apos; &amp; Qira&apos;ah</h3>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Latihan menyimak audio percakapan dan membaca teks berharakat sesuai level kemampuan.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-5">
                <MessageSquare className="h-5 w-5 text-[var(--brand-primary)] mb-3" />
                <h3 className="font-semibold">Latihan Kalam</h3>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Latihan pelafalan dan dialog dengan perekaman suara serta riwayat latihan mandiri.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Levels */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <h2 className="text-xl font-semibold tracking-tight mb-2">
            Lima Level Terstruktur
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-8">
            Setiap pengguna baru mengikuti Placement Test untuk menentukan level awal secara objektif.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {LEARNING_LEVELS.map((lvl) => (
              <div
                key={lvl.code}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-medium text-[var(--text-secondary)]">
                    Level {lvl.order}
                  </span>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <h3 className="font-semibold">{lvl.nameLatin}</h3>
                    <ArabicText size="sm" className="text-lg text-[var(--brand-primary)]">
                      {lvl.nameArabic}
                    </ArabicText>
                  </div>
                  <p className="text-xs font-medium text-[var(--brand-primary)] mt-0.5">
                    {lvl.nameId}
                  </p>
                </div>
                <p className="mt-3 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {lvl.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] py-6 text-center text-xs text-[var(--text-secondary)]">
        © {new Date().getFullYear()} LISAN (لِسَانٌ). Platform Pembelajaran Bahasa Arab.
      </footer>
    </div>
  );
}
