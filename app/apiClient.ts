const API = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8001";

export type ApiResp = { ok: boolean; message: string };

export async function postJSON<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.detail || "Request failed");
  return data as T;
}
