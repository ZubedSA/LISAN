import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(80, "Nama maksimal 80 karakter."),
  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .toLowerCase(),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(100, "Kata sandi maksimal 100 karakter."),
  timezone: z.string().trim().min(2).max(64).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid.").toLowerCase(),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  displayName: z.string().trim().min(2).max(80).optional(),
  bio: z.string().trim().max(300).optional().nullable(),
  dailyWordTarget: z.number().int().min(3).max(30).optional(),
  theme: z.enum(["LIGHT", "DARK", "SYSTEM"]).optional(),
  timezone: z.string().trim().min(2).max(64).optional(),
  audioAutoplay: z.boolean().optional(),
  audioSpeed: z.number().min(0.5).max(1.75).optional(),
  notificationsEnabled: z.boolean().optional(),
  dailyReminderTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Format waktu harus HH:MM.")
    .optional(),
  showTransliteration: z.boolean().optional(),
  showTranslation: z.boolean().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Kata sandi saat ini wajib diisi."),
  newPassword: z
    .string()
    .min(8, "Kata sandi baru minimal 8 karakter.")
    .max(100, "Kata sandi baru maksimal 100 karakter."),
});
