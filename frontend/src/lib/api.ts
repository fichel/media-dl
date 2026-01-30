import { DownloadRequest, FetchResponse } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchMedia(url: string): Promise<FetchResponse> {
  const res = await fetch(`${API_BASE}/api/media/fetch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.detail || `Failed to fetch media (${res.status})`);
  }
  return res.json();
}

export function previewUrl(shortcode: string, index: number): string {
  return `${API_BASE}/api/media/preview/${shortcode}/${index}`;
}

export async function downloadMedia(req: DownloadRequest): Promise<void> {
  const res = await fetch(`${API_BASE}/api/media/download`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.detail || `Download failed (${res.status})`);
  }

  const disposition = res.headers.get("Content-Disposition");
  const match = disposition?.match(/filename="(.+?)"/);
  const filename = match?.[1] || "download";

  const blob = await res.blob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}
