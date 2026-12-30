/**
 * Simple in-memory sliding-window rate limiter, per function instance.
 * Instances are not shared, so this is a soft limit, but it needs no extra service.
 */
export class RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly maxKeys = 10_000
  ) {}

  allow(key: string, now = Date.now()): boolean {
    const cutoff = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((t) => t > cutoff);
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.delete(key);
    this.hits.set(key, recent);
    if (this.hits.size > this.maxKeys) this.prune(cutoff);
    return true;
  }

  private prune(cutoff: number) {
    for (const [k, v] of this.hits) {
      if (v.every((t) => t <= cutoff)) this.hits.delete(k);
    }
    // Still too big: drop oldest keys (Map preserves insertion order).
    while (this.hits.size > this.maxKeys) {
      const first = this.hits.keys().next().value;
      if (first === undefined) break;
      this.hits.delete(first);
    }
  }
}
