"use client";

import { useState } from "react";
import { useLocale } from "@/lib/i18n/context";
import type { DevPreviewRole } from "@/lib/supabase/env";
import styles from "@/components/shared/SharedUi.module.css";

export function DevRoleBar() {
  const { dict } = useLocale();
  const [switching, setSwitching] = useState<DevPreviewRole | null>(null);

  async function switchRole(role: DevPreviewRole) {
    setSwitching(role);
    try {
      const res = await fetch("/api/dev-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        const data = (await res.json()) as { redirectTo?: string };
        window.location.href = data.redirectTo ?? "/";
      }
    } finally {
      setSwitching(null);
    }
  }

  return (
    <aside className={styles.devBar} aria-label={dict.common.devPreviewLabel}>
      <span className={styles.devBarTag}>{dict.common.devPreviewLabel}</span>
      <div className={styles.devBarBtns}>
        <button
          type="button"
          id="dev-role-user"
          disabled={switching !== null}
          onClick={() => switchRole("user")}
          className={styles.devRoleBtn}
        >
          {dict.common.devRoleUser}
        </button>
        <button
          type="button"
          id="dev-role-admin"
          disabled={switching !== null}
          onClick={() => switchRole("admin")}
          className={styles.devRoleBtn}
        >
          {dict.common.devRoleAdmin}
        </button>
        <button
          type="button"
          id="dev-role-unauth"
          disabled={switching !== null}
          onClick={() => switchRole("unauthorized")}
          className={styles.devRoleBtn}
        >
          {dict.common.devRoleUnauthorized}
        </button>
      </div>
    </aside>
  );
}
