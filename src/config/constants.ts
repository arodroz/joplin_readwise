// Centralized constants for the Joplin Readwise Sync plugin

/**
 * Rate limiting constants
 * Readwise/Reader APIs allow 20 requests per minute for export endpoints.
 * Using 3.5 seconds between requests to stay safely under the limit.
 */
export const RATE_LIMITING = {
  /** Interval between Readwise API requests in milliseconds */
  READWISE_REQUEST_INTERVAL_MS: 3500,
  /** Interval between Reader API requests in milliseconds */
  READER_REQUEST_INTERVAL_MS: 3500,
} as const;

/**
 * Source URL prefixes used to identify notes created by this plugin.
 * These are stored in the note's source_url field for upsert matching.
 */
export const SOURCE_PREFIXES = {
  /** Prefix for Readwise highlight notes */
  READWISE: 'readwise:',
  /** Prefix for Reader document notes */
  READER: 'reader:',
} as const;

/**
 * Cache configuration settings
 */
export const CACHE = {
  /** Time-to-live for folder cache entries in milliseconds (5 minutes) */
  FOLDER_TTL_MS: 5 * 60 * 1000,
} as const;
