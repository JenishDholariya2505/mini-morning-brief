import type { Brief, Instrument } from "./types";

const TIMEOUT_MS = 10_000;

/** An error the API explained, for example an unknown symbol. */
export class ApiError extends Error {}

export function getInstruments(): Promise<Instrument[]> {
  return request("/instruments");
}

export function getWatchlist(): Promise<Instrument[]> {
  return request("/watchlist");
}

export function getBrief(date?: string): Promise<Brief> {
  const query = date ? `?${new URLSearchParams({ date })}` : "";
  return request(`/brief${query}`);
}

export async function addToWatchlist(symbol: string): Promise<void> {
  await request("/watchlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ symbol }),
  });
}

export async function removeFromWatchlist(symbol: string): Promise<void> {
  await request(`/watchlist/${encodeURIComponent(symbol)}`, {
    method: "DELETE",
  });
}

/** Runs on the server only, so the browser never needs the API address. */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = process.env.API_URL;
  if (!baseUrl) throw new Error("API_URL is not set");

  const response = await fetch(new URL(path, baseUrl), {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (response.status >= 400 && response.status < 500) {
    const { message } = (await response.json()) as { message: string };
    throw new ApiError(message);
  }
  if (!response.ok) {
    throw new Error(`API returned ${response.status} for ${path}`);
  }
  return response.status === 204
    ? (undefined as T)
    : ((await response.json()) as T);
}
