import type { env } from "../config/env.js";

export interface Limits {
  minuteMax: number;
  minuteTokens: number;
  shortMax: number;
  shortMs: number;
  ipDaily: number;
  globalDaily: number;
  dailyBytes: number;
  dayMs: number;
}

export function usageLimits(config: typeof env): Limits {
  return {
    minuteMax: 2,
    minuteTokens: 8000,
    shortMax: config.GEMINI_IP_SHORT_MAX,
    shortMs: 900000,
    ipDaily: config.GEMINI_IP_DAILY_MAX,
    globalDaily: 8,
    dailyBytes: config.GEMINI_DAILY_BYTES,
    dayMs: 86400000,
  };
}

export interface UsageStore {
  // Zero permits the request. A positive integer is Retry-After in seconds.
  // A check only looks at capacity. Only reserve authorizes synthesis.
  evaluate(client: string, bytes: number, mode: "check" | "reserve", tokens: number): Promise<number>;
}

interface Entry {
  tokens: number;
  at: number;
  client: string;
  bytes: number;
}

export class MemoryUsageStore implements UsageStore {
  private entries: Entry[] = [];
  constructor(private limits: Limits, private now = Date.now) {}

  async evaluate(client: string, bytes: number, mode: "check" | "reserve", tokens: number) {
    const now = this.now();
    const l = this.limits;
    this.entries = this.entries.filter(e => e.at + l.dayMs > now);
    let ipDaily = 0, short = 0, count = 0, total = bytes;
    let retryAt = bytes > l.dailyBytes ? now + l.dayMs : now;
    let minuteCount = 0, minuteCost = tokens;
    if (tokens > l.minuteTokens) retryAt = Math.max(retryAt, now + 60000);
    // Newest first: the first crossing identifies which admission must expire.
    for (const e of this.entries) {
      if (e.at + 60000 > now) {
        minuteCost += e.tokens;
        if (++minuteCount >= l.minuteMax || minuteCost > l.minuteTokens) retryAt = Math.max(retryAt, e.at + 60000);
      }
      count++;
      total += e.bytes;
      if (count >= l.globalDaily || total > l.dailyBytes) retryAt = Math.max(retryAt, e.at + l.dayMs);
      if (e.client !== client) continue;
      if (++ipDaily >= l.ipDaily) retryAt = Math.max(retryAt, e.at + l.dayMs);
      if (e.at + l.shortMs > now && ++short >= l.shortMax) retryAt = Math.max(retryAt, e.at + l.shortMs);
    }
    const retry = Math.ceil((retryAt - now) / 1000);
    if (!retry && mode === "reserve") this.entries.unshift({ at: now, client, bytes, tokens });
    return retry;
  }
}
