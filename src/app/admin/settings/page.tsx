"use client";

import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AuditLogRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
  actor: { name: string | null; email: string };
}

export default function AdminSettingsPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => setAuditLogs(data.auditLogs ?? []));
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Pengaturan &amp; Audit Log</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Riwayat Audit Log (50 Terbaru)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {auditLogs.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">Belum ada catatan audit log.</p>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="accent">{log.action}</Badge>
                  <span className="font-medium">{log.entityType}</span>
                  <span className="text-[var(--text-secondary)]">{log.entityId}</span>
                </div>
                <div className="text-[var(--text-secondary)]">
                  {log.actor.name || log.actor.email} •{" "}
                  {new Date(log.createdAt).toLocaleString("id-ID")}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
