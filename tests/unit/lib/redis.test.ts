import { describe, it, expect, beforeEach } from "vitest";

// Mock environment before importing module
beforeEach(() => {
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  delete process.env.FEATURE_FLAGS_DISABLE_REDIS;
});

describe("redis client", () => {
  it("creates memory fallback when no Upstash configured", async () => {
    const { redis } = await import("@/lib/redis");
    const ping = await redis.ping();
    expect(ping).toBe("PONG");
  });

  it("sets and gets values", async () => {
    const { redis } = await import("@/lib/redis");
    await redis.set("test:key", { hello: "world" });
    const value = await redis.get<{ hello: string }>("test:key");
    expect(value).toEqual({ hello: "world" });
  });

  it("deletes values", async () => {
    const { redis } = await import("@/lib/redis");
    await redis.set("test:del", "value");
    const deleted = await redis.del("test:del");
    expect(deleted).toBe(1);
    const value = await redis.get("test:del");
    expect(value).toBeNull();
  });

  it("increments counter", async () => {
    const { redis } = await import("@/lib/redis");
    await redis.del("test:counter");
    const first = await redis.incr("test:counter");
    const second = await redis.incr("test:counter");
    expect(first).toBe(1);
    expect(second).toBe(2);
  });

  it("handles expiry", async () => {
    const { redis } = await import("@/lib/redis");
    await redis.setex("test:expire", 1, "temp");
    let value = await redis.get("test:expire");
    expect(value).toBe("temp");

    await new Promise((r) => setTimeout(r, 1100));
    value = await redis.get("test:expire");
    expect(value).toBeNull();
  });

  it("handles sorted sets for rate limiting pipeline", async () => {
    const { redis } = await import("@/lib/redis");
    const key = "test:zset";
    await redis.del(key);

    const now = Date.now();
    await redis.zadd(key, { score: now, member: "req-1" });
    await redis.zadd(key, { score: now + 1000, member: "req-2" });

    const count = await redis.zcard(key);
    expect(count).toBe(2);

    const removed = await redis.zremrangebyscore(key, 0, now - 1);
    expect(removed).toBe(0);
  });

  it("supports pipeline operations", async () => {
    const { redis } = await import("@/lib/redis");
    const key = "test:pipeline";
    await redis.del(key);

    const pipeline = redis.pipeline();
    pipeline.zadd(key, { score: 1000, member: "a" });
    pipeline.zadd(key, { score: 2000, member: "b" });
    pipeline.zcard(key);
    pipeline.expire(key, 60);

    const results = await pipeline.exec();
    expect(results[0]).toBe(1);
    expect(results[1]).toBe(1);
    expect(results[2]).toBe(2);
  });
});
