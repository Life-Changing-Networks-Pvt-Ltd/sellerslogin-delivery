const STORAGE_KEY = "sld-admin-origin";

export function allowedAdminOrigins() {
  const raw = [process.env.NEXT_PUBLIC_ADMIN_ORIGINS, process.env.NEXT_PUBLIC_ADMIN_URL]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(",");
  const origins: string[] = [];
  const seen = new Set<string>();
  for (const entry of raw.split(",")) {
    const text = entry.split("|")[0].trim();
    if (!text) continue;
    try {
      const origin = new URL(text).origin;
      if (seen.has(origin)) continue;
      seen.add(origin);
      origins.push(origin);
    } catch {
      /* skip a value that is not a URL */
    }
  }
  if (origins.length === 0 && process.env.NODE_ENV !== "production") {
    origins.push("http://localhost:5173");
  }
  return origins;
}

export function adminUrl() {
  const allowed = allowedAdminOrigins();
  if (typeof window !== "undefined") {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved && allowed.includes(saved)) return saved;
    } catch {
      /* fall through to the configured dashboard */
    }
  }
  return allowed[0] || "";
}
