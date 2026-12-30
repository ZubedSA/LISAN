"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { registerSchema } from "@/lib/validators/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArabicText } from "@/components/ui/arabic-text";

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    const timezone =
      typeof Intl !== "undefined"
        ? Intl.DateTimeFormat().resolvedOptions().timeZone
        : "Asia/Jakarta";

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, timezone }),
    });

    const data = await res.json();
    if (!res.ok) {
      setServerError(data.error || "Gagal mendaftar.");
      return;
    }

    const loginRes = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (loginRes?.error) {
      router.push("/login");
      return;
    }

    router.push("/placement-test");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-page)] px-4 py-10">
      <Link href="/" className="mb-6 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-white dark:text-[#111B17] font-bold">
          ل
        </div>
        <span className="text-xl font-bold tracking-tight">LISAN</span>
        <ArabicText size="sm" className="text-base text-[var(--brand-primary)]">
          لِسَانٌ
        </ArabicText>
      </Link>

      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl">Buat Akun LISAN</CardTitle>
          <CardDescription>
            Setelah mendaftar, Anda akan mengikuti Placement Test singkat untuk menentukan level belajar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {serverError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-[var(--danger)]">
                {serverError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="name" className="text-sm font-medium">
                Nama Lengkap
              </label>
              <Input
                id="name"
                type="text"
                placeholder="Ahmad Fauzan"
                autoComplete="name"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-[var(--danger)]">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="nama@email.com"
                autoComplete="email"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-[var(--danger)]">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium">
                Kata Sandi
              </label>
              <Input
                id="password"
                type="password"
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-[var(--danger)]">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Daftar &amp; Mulai Placement Test
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-[var(--text-secondary)]">
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="font-medium text-[var(--brand-primary)] hover:underline"
            >
              Masuk
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
