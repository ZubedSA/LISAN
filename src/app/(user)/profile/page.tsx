"use client";

import React, { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut, Save, Shield, Volume2, Sun, Moon, Monitor } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useTheme } from "@/components/providers/theme-provider";

interface ProfileResponse {
  user: {
    id: string;
    name: string | null;
    email: string;
    profile: {
      displayName: string | null;
      bio: string | null;
      dailyWordTarget: number;
      placementCompleted: boolean;
      currentLevel: {
        nameLatin: string;
        nameArabic: string;
        nameId: string;
      } | null;
    } | null;
    settings: {
      theme: "LIGHT" | "DARK" | "SYSTEM";
      timezone: string;
      audioAutoplay: boolean;
      audioSpeed: number;
      notificationsEnabled: boolean;
      dailyReminderTime: string;
      showTransliteration: boolean;
      showTranslation: boolean;
    } | null;
  };
}

export default function ProfilePage() {
  const { setTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [levelText, setLevelText] = useState("Belum ditentukan");
  const [dailyWordTarget, setDailyWordTarget] = useState(10);
  const [timezone, setTimezone] = useState("Asia/Jakarta");
  const [themePref, setThemePref] = useState<"LIGHT" | "DARK" | "SYSTEM">("LIGHT");
  const [audioAutoplay, setAudioAutoplay] = useState(true);
  const [audioSpeed, setAudioSpeed] = useState(1.0);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showTransliteration, setShowTransliteration] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data: ProfileResponse) => {
        if (data.user) {
          setEmail(data.user.email);
          setName(data.user.profile?.displayName || data.user.name || "");
          setBio(data.user.profile?.bio || "");
          setDailyWordTarget(data.user.profile?.dailyWordTarget ?? 10);
          if (data.user.profile?.currentLevel) {
            const lvl = data.user.profile.currentLevel;
            setLevelText(`${lvl.nameLatin} (${lvl.nameArabic}) — ${lvl.nameId}`);
          }
          if (data.user.settings) {
            setTimezone(data.user.settings.timezone);
            setThemePref(data.user.settings.theme);
            setAudioAutoplay(data.user.settings.audioAutoplay);
            setAudioSpeed(data.user.settings.audioSpeed);
            setNotificationsEnabled(data.user.settings.notificationsEnabled);
            setShowTransliteration(data.user.settings.showTransliteration);
            setShowTranslation(data.user.settings.showTranslation);
          }
        }
      })
      .catch(() => setError("Gagal memuat data profil."))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          displayName: name,
          bio: bio || null,
          dailyWordTarget,
          timezone,
          theme: themePref,
          audioAutoplay,
          audioSpeed,
          notificationsEnabled,
          showTransliteration,
          showTranslation,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan profil.");
      } else {
        setTheme(themePref);
        setMessage("Pengaturan profil berhasil disimpan.");
      }
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdSaving(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memperbarui kata sandi.");
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setMessage("Kata sandi berhasil diperbarui.");
      }
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setPwdSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Profil &amp; Pengaturan</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Kelola identitas belajar, preferensi audio, tampilan, dan keamanan akun.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </Button>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-[var(--success)]">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Informasi Akun</CardTitle>
            <CardDescription>Level pembelajaran saat ini dan target harian Anda.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-[var(--text-secondary)]">Level:</span>
              <Badge variant="accent">{levelText}</Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nama Tampilan</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Email</label>
                <Input value={email} disabled />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Target Kosakata Harian</label>
                <Input
                  type="number"
                  min={3}
                  max={30}
                  value={dailyWordTarget}
                  onChange={(e) => setDailyWordTarget(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Zona Waktu</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm"
                >
                  <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
                  <option value="Asia/Makassar">Asia/Makassar (WITA)</option>
                  <option value="Asia/Jayapura">Asia/Jayapura (WIT)</option>
                  <option value="Asia/Riyadh">Asia/Riyadh (AST)</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Catatan / Tujuan Belajar</label>
              <Input
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Contoh: Memahami bacaan Al-Qur'an dan percakapan sehari-hari"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-[var(--brand-primary)]" />
              Preferensi Belajar &amp; Tampilan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Tema Tampilan</label>
              <div className="grid grid-cols-3 gap-2 max-w-md">
                {(
                  [
                    { value: "LIGHT", label: "Terang", icon: Sun },
                    { value: "DARK", label: "Gelap", icon: Moon },
                    { value: "SYSTEM", label: "Sistem", icon: Monitor },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = themePref === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setThemePref(item.value)}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium cursor-pointer transition-colors ${
                        active
                          ? "border-[var(--brand-primary)] bg-[var(--brand-secondary-soft)] text-[var(--brand-primary)]"
                          : "border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Kecepatan Audio</label>
                <select
                  value={audioSpeed}
                  onChange={(e) => setAudioSpeed(Number(e.target.value))}
                  className="flex h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm"
                >
                  <option value={0.75}>0.75x (Lambat)</option>
                  <option value={1}>1.0x (Normal)</option>
                  <option value={1.25}>1.25x (Cepat)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={audioAutoplay}
                  onChange={(e) => setAudioAutoplay(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                Putar audio pelafalan otomatis saat membuka kartu kosakata
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTransliteration}
                  onChange={(e) => setShowTransliteration(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                Tampilkan transliterasi Latin pada kartu kosakata
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTranslation}
                  onChange={(e) => setShowTranslation(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                Tampilkan terjemahan bahasa Indonesia secara default
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => setNotificationsEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                Aktifkan pengingat belajar harian
              </label>
            </div>

            <div className="pt-2">
              <Button type="submit" isLoading={saving}>
                <Save className="h-4 w-4" />
                Simpan Pengaturan
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--brand-primary)]" />
            Keamanan Akun
          </CardTitle>
          <CardDescription>Perbarui kata sandi Anda secara berkala.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Kata Sandi Saat Ini</label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Kata Sandi Baru</label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>
            <Button type="submit" variant="outline" isLoading={pwdSaving}>
              Perbarui Kata Sandi
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
