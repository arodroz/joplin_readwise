// Custom error types for standardized error handling

/**
 * Base error class for all sync-related errors
 */
export class SyncError extends Error {
  constructor(
    message: string,
    public code: string,
    public source: string,
    public originalError?: unknown
  ) {
    super(message);
    this.name = 'SyncError';
  }
}

/**
 * Error thrown when an API request fails
 */
export class ApiError extends SyncError {
  constructor(
    message: string,
    public statusCode: number,
    originalError?: unknown
  ) {
    super(message, `API_ERROR_${statusCode}`, 'api', originalError);
    this.name = 'ApiError';
  }

  /**
   * Check if this is a rate limit error
   */
  isRateLimitError(): boolean {
    return this.statusCode === 429;
  }

  /**
   * Check if this is a server error that might be transient
   */
  isServerError(): boolean {
    return this.statusCode >= 500 && this.statusCode < 600;
  }

  /**
   * Check if this is an authentication error
   */
  isAuthError(): boolean {
    return this.statusCode === 401 || this.statusCode === 403;
  }
}

/**
 * Error thrown when validation fails
 */
export class ValidationError extends SyncError {
  constructor(message: string, public field: string) {
    super(message, 'VALIDATION_ERROR', 'validation');
    this.name = 'ValidationError';
  }
}
