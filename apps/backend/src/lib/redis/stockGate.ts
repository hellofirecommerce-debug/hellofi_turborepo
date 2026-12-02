// ── Redis stock gate ──
// A counter of FREE units per variant (quantity − reservedQuantity) kept in Redis.
// At checkout the counter is checked + decremented in ONE Lua script, so when
// 10,000 people try to buy 1 unit, 9,999 are turned away inside Redis in <1 ms
// and never touch Postgres or Razorpay.
//
// Redis is only the GATE. Postgres stays the source of truth: the winner still
// does the atomic Postgres reservation, so a stale counter can never oversell.
// Keys expire after STOCK_KEY_TTL and reload from Postgres, so any drift
// (crash, manual DB edit) heals by itself.
import redis from "./redis.client";
import prisma from "@repo/db";

const STOCK_KEY_TTL = 300; // seconds — matches "try again after 5 mins"
const REDIS_TIMEOUT_MS = 300; // never let a slow Redis block checkout

const key = (variantId: string) => `stock:free:${variantId}`;

// All-or-nothing take for several variants.
// returns  0 → taken
//         -1 → a key is missing (caller loads it from Postgres and retries)
//          i → the i-th line (1-based) doesn't have enough free units
const TAKE_LUA = `
for i = 1, #KEYS do
  local v = redis.call('GET', KEYS[i])
  if not v then return -1 end
  if tonumber(v) < tonumber(ARGV[i]) then return i end
end
for i = 1, #KEYS do
  redis.call('DECRBY', KEYS[i], ARGV[i])
end
return 0
`;

// give units back — only if the key still exists (a missing key reloads from Postgres)
const GIVE_LUA = `
for i = 1, #KEYS do
  if redis.call('EXISTS', KEYS[i]) == 1 then
    redis.call('INCRBY', KEYS[i], ARGV[i])
  end
end
return 1
`;

function withTimeout<T>(p: Promise<T>): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("redis timeout")), REDIS_TIMEOUT_MS),
    ),
  ]);
}

/** seed missing counters from Postgres (SET NX so a concurrent seed never overwrites) */
async function loadMissing(variantIds: string[]) {
  const rows = await prisma.buyingVariant.findMany({
    where: { id: { in: variantIds } },
    select: { id: true, quantity: true, reservedQuantity: true, availability: true },
  });
  const pipe = redis.pipeline();
  for (const r of rows) {
    const free = r.availability === "IN_STOCK" ? Math.max(0, r.quantity - r.reservedQuantity) : 0;
    pipe.set(key(r.id), free, "EX", STOCK_KEY_TTL, "NX");
  }
  await withTimeout(pipe.exec());
}

export type GateResult =
  | { ok: true; gated: boolean } // gated=false → Redis unavailable, Postgres alone decides
  | { ok: false; lineIndex: number }; // 0-based line that has no free units

/** try to take units for every line at once */
export async function takeStock(lines: { variantId: string; qty: number }[]): Promise<GateResult> {
  if (lines.length === 0) return { ok: true, gated: true };
  const keys = lines.map((l) => key(l.variantId));
  const qtys = lines.map((l) => String(l.qty));
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = Number(await withTimeout(redis.eval(TAKE_LUA, keys.length, ...keys, ...qtys)));
      if (res === 0) return { ok: true, gated: true };
      if (res > 0) return { ok: false, lineIndex: res - 1 };
      await loadMissing(lines.map((l) => l.variantId)); // -1 → seed and retry once
    }
    return { ok: true, gated: false };
  } catch (err) {
    console.error("stock gate unavailable, falling back to Postgres:", (err as Error).message);
    return { ok: true, gated: false };
  }
}

/** return units (reservation failed / payment failed / cancelled / expired) */
export async function giveBackStock(lines: { variantId: string; qty: number }[]) {
  if (lines.length === 0) return;
  try {
    await withTimeout(
      redis.eval(GIVE_LUA, lines.length, ...lines.map((l) => key(l.variantId)), ...lines.map((l) => String(l.qty))),
    );
  } catch (err) {
    // the key just expires and reloads from Postgres
    console.error("stock gate give-back failed:", (err as Error).message);
  }
}

/** stock changed outside checkout (admin edit, late sale) → reload on next use */
export async function resetStock(variantIds: string[]) {
  if (variantIds.length === 0) return;
  try {
    await withTimeout(redis.del(...variantIds.map(key)));
  } catch (err) {
    console.error("stock gate reset failed:", (err as Error).message);
  }
}
