import { Redis } from "@upstash/redis";
import type { env } from "../config/env.js";
import type { Limits, UsageStore } from "./budget.js";

const DEADLINE_MS = 3000;

// Redis TIME keeps independent function clocks out of budget decisions. A single
// SET with expiry commits all usage limits together. Rejections never write.
// Entries are stored newest first and bounded by the configured daily request cap.
const admissionScript = `
local key = KEYS[1]
local client, size, mode = ARGV[1], tonumber(ARGV[2]), ARGV[3]
local shortMax, shortMs = tonumber(ARGV[4]), tonumber(ARGV[5])
local ipMax, globalMax = tonumber(ARGV[6]), tonumber(ARGV[7])
local maxBytes, dayMs = tonumber(ARGV[8]), tonumber(ARGV[9])
local tokens, minuteMax, minuteTokens = tonumber(ARGV[10]), tonumber(ARGV[11]), tonumber(ARGV[12])
local minuteCount, minuteCost = 0, tokens
local time = redis.call('TIME')
local now = tonumber(time[1]) * 1000 + math.floor(tonumber(time[2]) / 1000)
local stored = redis.call('GET', key)
local rows = {}
if stored then
  assert(string.sub(stored, 1, 1) == '[', 'Invalid usage ledger')
  rows = cjson.decode(stored)
end
local accepted = {{now, client, size, tokens}}
local short, ipDaily, count, bytes = 0, 0, 0, size
local retryAt = now
if size > maxBytes then retryAt = now + dayMs end
if tokens > minuteTokens then retryAt = math.max(retryAt, now + 60000) end
for _, row in ipairs(rows) do
  local at = row[1]
  assert(type(at) == 'number' and type(row[2]) == 'string' and type(row[3]) == 'number' and row[3] > 0, 'Invalid usage record')
  if at + 60000 > now then
    -- Three-column ledgers from the Cloud TTS release have no token estimate.
    -- Charge the full minute budget for an older row until its minute expires.
    minuteCost = minuteCost + (row[4] or minuteTokens)
    minuteCount = minuteCount + 1
    if minuteCount >= minuteMax or minuteCost > minuteTokens then retryAt = math.max(retryAt, at + 60000) end
  end
  if at + dayMs > now then
    count, bytes = count + 1, bytes + row[3]
    if count >= globalMax or bytes > maxBytes then retryAt = math.max(retryAt, at + dayMs) end
    if row[2] == client then
      ipDaily = ipDaily + 1
      if ipDaily >= ipMax then retryAt = math.max(retryAt, at + dayMs) end
      if at + shortMs > now then
        short = short + 1
        if short >= shortMax then retryAt = math.max(retryAt, at + shortMs) end
      end
    end
    accepted[#accepted + 1] = row
  end
end
if retryAt > now then return {0, math.ceil((retryAt - now) / 1000)} end
if mode == 'reserve' then redis.call('SET', key, cjson.encode(accepted), 'PX', dayMs) end
return {1, 0}
`;

export function redisClient(config: Pick<typeof env, "UPSTASH_REDIS_REST_URL" | "UPSTASH_REDIS_REST_TOKEN">) {
  return new Redis({
    url: config.UPSTASH_REDIS_REST_URL, token: config.UPSTASH_REDIS_REST_TOKEN,
    retry: false, enableAutoPipelining: false, cache: "no-store",
    signal: () => AbortSignal.timeout(DEADLINE_MS),
  });
}

export class RedisUsageStore implements UsageStore {
  constructor(private redis: Pick<Redis, "eval">, private key: string, private limits: Limits) {}

  async evaluate(client: string, bytes: number, mode: "check" | "reserve", tokens: number) {
    const l = this.limits;
    const result = await this.redis.eval(admissionScript, [this.key], [
      client, bytes, mode, l.shortMax, l.shortMs, l.ipDaily, l.globalDaily, l.dailyBytes, l.dayMs, tokens, l.minuteMax, l.minuteTokens,
    ]);
    if (Array.isArray(result) && result.length === 2) {
      if (result[0] === 1 && result[1] === 0) return 0;
      if (result[0] === 0 && Number.isSafeInteger(result[1]) && result[1] > 0) return Number(result[1]);
    }
    throw new Error("Unconfirmed Redis admission");
  }
}
