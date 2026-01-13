// Rate limiter utility for API request throttling

/**
 * A reusable rate limiter that ensures a minimum interval between operations.
 * Used to stay under API rate limits for Readwise and Reader endpoints.
 */
export class RateLimiter {
  private lastRequestTime = 0;

  /**
   * Create a new rate limiter
   * @param minIntervalMs Minimum milliseconds between operations
   */
  constructor(private minIntervalMs: number) {}

  /**
   * Wait if necessary to respect the rate limit.
   * Call this before each API request.
   */
  async throttle(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    if (timeSinceLastRequest < this.minIntervalMs) {
      const waitTime = this.minIntervalMs - timeSinceLastRequest;
      console.log(`Rate limiting: waiting ${waitTime}ms before next request...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    this.lastRequestTime = Date.now();
  }

  /**
   * Reset the rate limiter state.
   * Useful for testing or when starting a fresh sync.
   */
  reset(): void {
    this.lastRequestTime = 0;
  }
}
