import { Redis as UpstashRedis } from "@upstash/redis";

type RedisPipeline = {
  zremrangebyscore: (key: string, min: number, max: number) => RedisPipeline;
  zcard: (key: string) => RedisPipeline;
  zadd: (key: string, value: { score: number; member: string }) => RedisPipeline;
  expire: (key: string, seconds: number) => RedisPipeline;
  incr: (key: string) => RedisPipeline;
  sadd: (key: string, member: string) => RedisPipeline;
  exec: () => Promise<unknown[]>;
};

type RedisClient = {
  get: <T>(key: string) => Promise<T | null>;
  set: (key: string, value: unknown, opts?: { ex?: number }) => Promise<void>;
  setex: (key: string, seconds: number, value: string) => Promise<void>;
  del: (...keys: string[]) => Promise<number>;
  incr: (key: string) => Promise<number>;
  incrbyfloat: (key: string, increment: number) => Promise<number>;
  exists: (key: string) => Promise<number>;
  keys: (pattern: string) => Promise<string[]>;
  scard: (key: string) => Promise<number>;
  sadd: (key: string, member: string) => Promise<number>;
  smembers: (key: string) => Promise<string[]>;
  sismember: (key: string, member: string) => Promise<number>;
  sscan: (key: string, cursor: number, opts?: { count?: number }) => Promise<[number, string[]]>;
  expire: (key: string, seconds: number) => Promise<number>;
  ttl: (key: string) => Promise<number>;
  zadd: (key: string, value: { score: number; member: string }) => Promise<number>;
  zcard: (key: string) => Promise<number>;
  zremrangebyscore: (key: string, min: number, max: number) => Promise<number>;
  zrange: (key: string, start: number, stop: number) => Promise<string[]>;
  pipeline: () => RedisPipeline;
  ping: () => Promise<string>;
  dbsize: () => Promise<number>;
  info?: () => Promise<string>;
};

function parseRedisValue(value: string | null) {
  if (value === null) return null;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

// ── Memory Redis (in-memory fallback) ──────────────────────────────────────

class MemoryPipeline implements RedisPipeline {
  private operations: Array<() => Promise<unknown>> = [];

  constructor(private store: MemoryRedis) {}

  zremrangebyscore(key: string, min: number, max: number) {
    this.operations.push(() => this.store.zremrangebyscore(key, min, max));
    return this;
  }

  zcard(key: string) {
    this.operations.push(() => this.store.zcard(key));
    return this;
  }

  zadd(key: string, value: { score: number; member: string }) {
    this.operations.push(() => this.store.zadd(key, value));
    return this;
  }

  expire(key: string, seconds: number) {
    this.operations.push(() => this.store.expire(key, seconds));
    return this;
  }

  incr(key: string) {
    this.operations.push(() => this.store.incr(key));
    return this;
  }

  sadd(key: string, member: string) {
    this.operations.push(() => this.store.sadd(key, member));
    return this;
  }

  async exec() {
    const results: unknown[] = [];
    for (const op of this.operations) {
      results.push(await op());
    }
    return results;
  }
}

class MemoryRedis {
  private store = new Map<string, { value: string; expiresAt: number | null }>();
  private sortedSets = new Map<string, Map<string, number>>();
  private sets = new Map<string, Set<string>>();

  private cleanup(key: string) {
    const entry = this.store.get(key);
    if (entry && entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return false;
    }
    return !!entry;
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.cleanup(key)) return null;
    return parseRedisValue(this.store.get(key)!.value) as T | null;
  }

  async set(key: string, value: unknown, opts?: { ex?: number }): Promise<void> {
    const expiresAt = opts?.ex ? Date.now() + opts.ex * 1000 : null;
    this.store.set(key, { value: JSON.stringify(value), expiresAt });
  }

  async setex(key: string, seconds: number, value: string): Promise<void> {
    await this.set(key, value, { ex: seconds });
  }

  async del(...keys: string[]): Promise<number> {
    let count = 0;
    for (const key of keys) {
      if (this.store.delete(key)) count++;
    }
    return count;
  }

  async incr(key: string): Promise<number> {
    const entry = this.store.get(key);
    if (entry) {
      this.cleanup(key);
    }
    const current = this.store.get(key);
    const val = current ? parseInt(current.value, 10) || 0 : 0;
    const next = (val + 1).toString();
    const expiresAt = current?.expiresAt ?? null;
    this.store.set(key, { value: next, expiresAt });
    return val + 1;
  }

  async incrbyfloat(key: string, increment: number): Promise<number> {
    const entry = this.store.get(key);
    if (entry) this.cleanup(key);
    const current = parseFloat(this.store.get(key)?.value ?? "0") || 0;
    const next = (current + increment).toString();
    const expiresAt = entry?.expiresAt ?? null;
    this.store.set(key, { value: next, expiresAt });
    return current + increment;
  }

  async exists(key: string): Promise<number> {
    return this.cleanup(key) ? 1 : 0;
  }

  async keys(_pattern: string): Promise<string[]> {
    return Array.from(this.store.keys());
  }

  async scard(key: string): Promise<number> {
    return this.sets.get(key)?.size ?? 0;
  }

  async sadd(key: string, member: string): Promise<number> {
    if (!this.sets.has(key)) this.sets.set(key, new Set());
    const set = this.sets.get(key)!;
    if (set.has(member)) return 0;
    set.add(member);
    return 1;
  }

  async smembers(key: string): Promise<string[]> {
    return Array.from(this.sets.get(key) ?? []);
  }

  async sismember(key: string, member: string): Promise<number> {
    return this.sets.get(key)?.has(member) ? 1 : 0;
  }

  async sscan(key: string, cursor: number, _opts?: { count?: number }): Promise<[number, string[]]> {
    const members = Array.from(this.sets.get(key) ?? []);
    return [0, members.slice(cursor)] as [number, string[]];
  }

  async expire(key: string, seconds: number): Promise<number> {
    if (!this.store.has(key)) return 0;
    const entry = this.store.get(key)!;
    entry.expiresAt = Date.now() + seconds * 1000;
    return 1;
  }

  async ttl(key: string): Promise<number> {
    const entry = this.store.get(key);
    if (!entry) return -2;
    if (!entry.expiresAt) return -1;
    const remaining = Math.ceil((entry.expiresAt - Date.now()) / 1000);
    return Math.max(-2, remaining);
  }

  async zadd(key: string, value: { score: number; member: string }): Promise<number> {
    if (!this.sortedSets.has(key)) this.sortedSets.set(key, new Map());
    const set = this.sortedSets.get(key)!;
    const exists = set.has(value.member);
    set.set(value.member, value.score);
    return exists ? 0 : 1;
  }

  async zcard(key: string): Promise<number> {
    return this.sortedSets.get(key)?.size ?? 0;
  }

  async zremrangebyscore(key: string, min: number, max: number): Promise<number> {
    const set = this.sortedSets.get(key);
    if (!set) return 0;
    let count = 0;
    for (const [member, score] of set) {
      if (score >= min && score <= max) {
        set.delete(member);
        count++;
      }
    }
    return count;
  }

  async zrange(key: string, start: number, stop: number): Promise<string[]> {
    const set = this.sortedSets.get(key);
    if (!set) return [];
    const sorted = Array.from(set.entries()).sort((a, b) => a[1] - b[1]);
    const end = stop < 0 ? sorted.length + stop + 1 : stop + 1;
    return sorted.slice(start, end).map(([member]) => member);
  }

  pipeline() {
    return new MemoryPipeline(this);
  }

  async ping(): Promise<string> {
    return "PONG";
  }

  async dbsize(): Promise<number> {
    return this.store.size;
  }

  async info(): Promise<string> {
    return "# Memory\nredis_version:memory\n";
  }
}

// ── Upstash Redis adapter ──────────────────────────────────────────────────

class UpstashRedisAdapter {
  constructor(private client: UpstashRedis) {}

  async get<T>(key: string): Promise<T | null> {
    const value = await this.client.get<string>(key);
    return parseRedisValue(value) as T | null;
  }

  async set(key: string, value: unknown, opts?: { ex?: number }): Promise<void> {
    const serialized = JSON.stringify(value);
    if (opts?.ex) {
      await this.client.set(key, serialized, { ex: opts.ex });
    } else {
      await this.client.set(key, serialized);
    }
  }

  async setex(key: string, seconds: number, value: string): Promise<void> {
    await this.client.set(key, value, { ex: seconds });
  }

  async del(...keys: string[]): Promise<number> {
    const result = await this.client.del(...keys);
    return result === null ? 0 : Number(result);
  }

  async incr(key: string): Promise<number> {
    const result = await this.client.incr(key);
    return result === null ? 0 : Number(result);
  }

  async incrbyfloat(key: string, increment: number): Promise<number> {
    const result = await this.client.incrbyfloat(key, increment);
    return result === null ? 0 : Number(result);
  }

  async exists(key: string): Promise<number> {
    const result = await this.client.exists(key);
    return result === null ? 0 : Number(result);
  }

  async keys(pattern: string): Promise<string[]> {
    return await this.client.keys(pattern);
  }

  async scard(key: string): Promise<number> {
    const result = await this.client.scard(key);
    return result === null ? 0 : Number(result);
  }

  async sadd(key: string, member: string): Promise<number> {
    const result = await this.client.sadd(key, member);
    return result === null ? 0 : Number(result);
  }

  async smembers(key: string): Promise<string[]> {
    return await this.client.smembers(key);
  }

  async sismember(key: string, member: string): Promise<number> {
    const result = await this.client.sismember(key, member);
    return result === null ? 0 : Number(result);
  }

  async sscan(key: string, cursor: number, opts?: { count?: number }): Promise<[number, string[]]> {
    const result = await this.client.sscan(key, cursor, opts);
    return [Number(result[0]), result[1] as string[]];
  }

  async expire(key: string, seconds: number): Promise<number> {
    const result = await this.client.expire(key, seconds);
    return result === null ? 0 : Number(result);
  }

  async ttl(key: string): Promise<number> {
    const result = await this.client.ttl(key);
    return result === null ? -2 : Number(result);
  }

  async zadd(key: string, value: { score: number; member: string }): Promise<number> {
    const result = await this.client.zadd(key, value);
    return result === null ? 0 : Number(result);
  }

  async zcard(key: string): Promise<number> {
    const result = await this.client.zcard(key);
    return result === null ? 0 : Number(result);
  }

  async zremrangebyscore(key: string, min: number, max: number): Promise<number> {
    const result = await this.client.zremrangebyscore(key, min, max);
    return result === null ? 0 : Number(result);
  }

  async zrange(key: string, start: number, stop: number): Promise<string[]> {
    return await this.client.zrange(key, start, stop);
  }

  pipeline() {
    const p = this.client.pipeline();
    return {
      zremrangebyscore(key: string, min: number, max: number) {
        p.zremrangebyscore(key, min, max);
        return this;
      },
      zcard(key: string) {
        p.zcard(key);
        return this;
      },
      zadd(key: string, value: { score: number; member: string }) {
        p.zadd(key, value);
        return this;
      },
      expire(key: string, seconds: number) {
        p.expire(key, seconds);
        return this;
      },
      incr(key: string) {
        p.incr(key);
        return this;
      },
      sadd(key: string, member: string) {
        p.sadd(key, member);
        return this;
      },
      async exec() {
        return await p.exec();
      },
    } as RedisPipeline;
  }

  async ping(): Promise<string> {
    return await this.client.ping();
  }

  async dbsize(): Promise<number> {
    const result = await this.client.dbsize();
    return result === null ? 0 : Number(result);
  }

  async info(): Promise<string> {
    try {
      const client = this.client as unknown as { info?: () => Promise<string> };
      return (await client.info?.()) ?? "Upstash Redis";
    } catch {
      return "Upstash Redis";
    }
  }
}

// ── Client factory ─────────────────────────────────────────────────────────

const KEY_PREFIX = "nf:";

function createRedisClient(): RedisClient {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  const disabled = process.env.FEATURE_FLAGS_DISABLE_REDIS === "1";

  if (!disabled && url && token) {
    const upstash = new UpstashRedis({
      url,
      token,
    });
    return new UpstashRedisAdapter(upstash) as unknown as RedisClient;
  }

  console.warn("[lib:redis] Using in-memory fallback. Set KV_REST_API_URL and KV_REST_API_TOKEN for production Redis.");
  return new MemoryRedis() as unknown as RedisClient;
}

let _rawClient: RedisClient | null = null;

function getRawClient(): RedisClient {
  if (_rawClient) return _rawClient;
  _rawClient = createRedisClient();
  return _rawClient;
}

const rawClient = getRawClient();

// Prefix-wrapping proxy
const redis = new Proxy(rawClient, {
  get(target, prop) {
    const original = (target as Record<string, unknown>)[prop as string];
    if (typeof original === "function") {
      return (...args: unknown[]) => {
        // Prefix the first argument if it's a string key
        if (typeof args[0] === "string" && !args[0].startsWith(KEY_PREFIX)) {
          args[0] = KEY_PREFIX + args[0];
        }
        return (original as (...a: unknown[]) => unknown).apply(target, args);
      };
    }
    return original;
  },
}) as unknown as RedisClient;

export { redis };
export type { RedisClient, RedisPipeline };
