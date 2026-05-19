import { redis } from "@/lib/redis";
import type { NextRequest } from "next/server";

export interface RateLimitConfig {
  id?: string;
  limit: number;
  windowSeconds: number;
  prefix?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  limit: number;
  retryAfter?: number;
}

export const RATE_LIMITS = {
  api: {
    default: { id: "api.default", limit: 100, windowSeconds: 60, prefix: "api" },
    auth: { id: "api.auth", limit: 10, windowSeconds: 60, prefix: "auth" },
  },
  forms: {
    contact: { id: "forms.contact", limit: 5, windowSeconds: 300, prefix: "form-contact" },
    partner: { id: "forms.partner", limit: 5, windowSeconds: 300, prefix: "form-partner" },
  },
  admin: {
    default: { id: "admin.default", limit: 200, windowSeconds: 60, prefix: "admin" },
  },
  public: {
    default: { id: "public.default", limit: 60, windowSeconds: 60, prefix: "public" },
  },
} as const;

export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const { limit, windowSeconds, prefix = "rl" } = config;
  const key = `${prefix}:${identifier}`;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const windowStart = now - windowMs;

  try {
    const pipeline = redis.pipeline();

    pipeline.zremrangebyscore(key, 0, windowStart);
    pipeline.zcard(key);
    pipeline.zadd(key, { score: now, member: `${now}-${Math.random()}` });
    pipeline.expire(key, windowSeconds);

    const results = await pipeline.exec();

    const currentCount = (results[1] as number) || 0;

    const allowed = currentCount < limit;
    const remaining = Math.max(0, limit - currentCount - 1);
    const resetAt = Math.ceil((now + windowMs) / 1000);

    return {
      allowed,
      remaining: allowed ? remaining : 0,
      resetAt,
      limit,
      retryAfter: allowed ? undefined : windowSeconds,
    };
  } catch (error) {
    console.error("[lib:rate-limit] Rate limit check failed:", error);
    return {
      allowed: true,
      remaining: limit,
      resetAt: Math.ceil((now + windowMs) / 1000),
      limit,
    };
  }
}

export function getClientIP(request: Request | NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp;
  return "unknown";
}

export function withRateLimit(
  config: RateLimitConfig,
  getIdentifier?: (request: Request) => string | Promise<string>
) {
  return function wrapHandler<TArgs extends unknown[]>(
    handler: (request: Request, ...args: TArgs) => Promise<Response>
  ) {
    return async function rateLimitedHandler(
      request: Request,
      ...args: TArgs
    ): Promise<Response> {
      const identifier = getIdentifier
        ? await getIdentifier(request)
        : getClientIP(request);

      const result = await checkRateLimit(identifier, config);

      if (!result.allowed) {
        return new Response(
          JSON.stringify({
            error: "Too many requests. Please try again later.",
            retryAfter: result.retryAfter,
          }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "X-RateLimit-Limit": String(result.limit),
              "X-RateLimit-Remaining": String(result.remaining),
              "X-RateLimit-Reset": String(result.resetAt),
              "Retry-After": String(result.retryAfter ?? 60),
            },
          }
        );
      }

      const response = await handler(request, ...args);
      response.headers.set("X-RateLimit-Limit", String(result.limit));
      response.headers.set("X-RateLimit-Remaining", String(result.remaining));
      response.headers.set("X-RateLimit-Reset", String(result.resetAt));

      return response;
    };
  };
}
