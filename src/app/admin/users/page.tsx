"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AdminUserRow {
  id: string;
  name: string | null;
  email: string;
  status: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
  roles: Array<{ role: { name: string } }>;
  profile: {
    placementCompleted: boolean;
    currentLevel: { nameLatin: string; order: number } | null;
  } | null;
  statistics: {
    totalXp: number;
    currentStreak: number;
    totalWordsLearned: number;
  } | null;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);

  const load = () => {
    fetch("/api/admin/users")
      .then((res) => res.json())
      .then((data) => setUsers(data.users ?? []));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (userId: string, current: string) => {
    const next = current === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, status: next }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Manajemen Pengguna</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daftar Pengguna ({users.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] px-4 py-3 text-sm"
            >
              <div>
                <p className="font-semibold">
                  {u.name || "Tanpa Nama"}{" "}
                  <span className="text-xs font-normal text-[var(--text-secondary)]">
                    ({u.email})
                  </span>
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                  {u.roles.map((r) => (
                    <Badge key={r.role.name} variant="outline">
                      {r.role.name}
                    </Badge>
                  ))}
                  <Badge variant="accent">
                    {u.profile?.currentLevel
                      ? `Level ${u.profile.currentLevel.order}: ${u.profile.currentLevel.nameLatin}`
                      : "Belum Placement"}
                  </Badge>
                  <span className="text-[var(--text-secondary)]">
                    {u.statistics?.totalXp ?? 0} XP • {u.statistics?.totalWordsLearned ?? 0} kata
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant={u.status === "ACTIVE" ? "success" : "danger"}>
                  {u.status}
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleStatus(u.id, u.status)}
                >
                  {u.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
