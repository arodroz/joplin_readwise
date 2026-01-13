# Code Smells & Refactoring Tasks

**Version**: 1.1.0
**Created**: January 13, 2026
**Last Updated**: January 13, 2026

## Statistics Summary

~~3 Critical 🔴 | 4 Moderate 🟡 | 7 Minor 🟢 | 0 Info ℹ️ | Total: 14 issues~~

**Updated:** 1 Critical 🔴 | 0 Moderate 🟡 | 5 Minor 🟢 | 0 Info ℹ️ | Total: 6 open issues (8 resolved ✅)

---

## Critical Issues 🔴

## Duplicated Rate Limiting Logic [Resolved ✅]

- **Severity**: Critical
- **Effort**: Low
- **Estimated Time**: 1-2 hours
- **Files Affected**: `api/readwise.ts`, `api/reader.ts`
- **Dependencies**: None
- **Blocking**: Issue #13
- **Labels**: `refactoring`, `maintainability`, `performance`
- **Related GitHub Issues**:
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026
- **Resolved**: January 13, 2026

### Description

Identical `throttle()` function and `lastRequestTime` variable exist in both `api/readwise.ts:10-19` and `api/reader.ts:10-19`. This violates the DRY principle and creates maintenance burden. Any changes to rate limiting logic must be made in two places, increasing the risk of inconsistencies and bugs.

### Resolution

Created `src/utils/rateLimiter.ts` with a reusable `RateLimiter` class. Both API clients now import and use this shared implementation with constants from `src/config/constants.ts`.

### Related

- Enables Issue #13: No Retry Strategy

---

## No Cleanup of Deleted Items [Open]

- **Severity**: Critical
- **Effort**: Very High
- **Estimated Time**: 3+ days
- **Files Affected**: `api/readwise.ts`, `api/reader.ts`, `sync/highlightSync.ts`, `sync/documentSync.ts`, `sync/syncManager.ts`
- **Dependencies**: Issue #3
- **Blocking**: None
- **Labels**: `architecture`, `data-integrity`, `complex`
- **Related GitHub Issues**: 
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026

### Description

The sync logic only creates and updates items but never deletes Joplin notes when Readwise/Reader items are deleted. Over time, this leads to accumulation of stale data in Joplin. The code does filter out `is_deleted` books in `highlightSync.ts:29` but doesn't track or delete previously synced items that have since been deleted.

### Proposed Solution

1. Add deleted items tracking to the sync state
2. Implement a comparison between current API data and local Joplin notes
3. Delete Joplin notes for items that no longer exist in Readwise/Reader
4. Consider using a "soft delete" or "archive" approach first (move to special folder)
5. Add settings option for "Auto-delete deleted items" (off by default for safety)

```typescript
// sync/syncManager.ts
export interface DeletedItemsResult {
  deleted: number;
  errors: number;
}

async function cleanupDeletedItems(
  token: string,
  sourceType: 'readwise' | 'reader'
): Promise<DeletedItemsResult> {
  // 1. Fetch all current items from API
  // 2. Fetch all existing notes with source_url prefix
  // 3. Identify items that exist in Joplin but not in API
  // 4. Delete or archive those notes
}
```

### Related

- Depends on Issue #3: Manual Folder Caching Issues
- May require changes to folder structure for archive folder

---

## Manual Folder Caching Issues [Resolved ✅]

- **Severity**: Critical
- **Effort**: Medium
- **Estimated Time**: 2-4 hours
- **Files Affected**: `joplin/folderManager.ts`
- **Dependencies**: None
- **Blocking**: Issue #2
- **Labels**: `architecture`, `maintainability`, `testing`
- **Related GitHub Issues**:
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026
- **Resolved**: January 13, 2026

### Description

`folderManager.ts:6` uses a manual Map-based caching approach with no invalidation strategy. The cache (`folderCache`) can become stale if folders are renamed, deleted, or moved externally in Joplin. The cache is only cleared at the start of each sync, but if folders change during a sync, inconsistencies can occur.

### Resolution

Updated `folderManager.ts` to use TTL-based cache invalidation. Cache entries now include timestamps and are validated against `CACHE.FOLDER_TTL_MS` (5 minutes) from `src/config/constants.ts`.

### Related

- Blocks Issue #2: No Cleanup of Deleted Items

---

## Moderate Code Smells 🟡

## Global State (isSyncing variable) [Resolved ✅]

- **Severity**: Moderate
- **Effort**: Low
- **Estimated Time**: 1-2 hours
- **Files Affected**: `sync/syncManager.ts`
- **Dependencies**: None
- **Blocking**: None
- **Labels**: `testing`, `architecture`, `refactoring`
- **Related GitHub Issues**:
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026
- **Resolved**: January 13, 2026

### Description

`syncManager.ts:21` uses a module-level `isSyncing` variable to prevent concurrent syncs. This global state makes the code difficult to test, can cause issues during plugin reload scenarios, and prevents multiple sync instances from running simultaneously (even for different data sources). The variable is also not reset if a sync fails.

### Resolution

Refactored `syncManager.ts` to use a `SyncManager` class that encapsulates sync state. Added `getStatus()` method and `syncId` tracking. Exported convenience functions for backward compatibility.

### Related

- None

---

## Complex HTML→Markdown Conversion [Resolved ✅]

- **Severity**: Moderate
- **Effort**: Low
- **Estimated Time**: 1-2 hours
- **Files Affected**: `templates/documentNote.ts`
- **Dependencies**: None
- **Blocking**: Issue #10
- **Labels**: `maintainability`, `security`, `refactoring`
- **Related GitHub Issues**:
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026
- **Resolved**: January 13, 2026

### Description

`documentNote.ts:4-79` contains a 75-line `htmlToMarkdown()` function that uses multiple regex passes to convert HTML to Markdown. This custom implementation is:
- Difficult to maintain and extend
- Likely incomplete (doesn't handle all HTML elements)
- Potential security risk (may not sanitize HTML properly)
- Replaces a problem that's already solved by mature libraries

The code comment itself admits this is a "simplified version" and suggests using turndown library.

### Resolution

Added `turndown` library to dependencies and replaced the 75-line regex implementation with a properly configured TurndownService. The new implementation is 25 lines and handles all HTML elements correctly.

### Related

- Blocks Issue #10: Missing Input Validation

---

## Inconsistent Error Handling [Resolved ✅]

- **Severity**: Moderate
- **Effort**: Medium
- **Estimated Time**: 2-4 hours
- **Files Affected**: All `api/*.ts`, `sync/*.ts`
- **Dependencies**: None
- **Blocking**: Issue #12
- **Labels**: `refactoring`, `maintainability`, `testing`
- **Related GitHub Issues**:
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026
- **Resolved**: January 13, 2026

### Description

The codebase mixes multiple error handling patterns:
- Some functions throw errors (`readwise.ts:97`, `reader.ts:97`)
- Others return error objects (`syncManager.ts:18`)
- Some use console.error for logging
- No standardized error types or error codes
- No centralized error handling middleware
- Difficult to test error scenarios consistently

### Resolution

Created `src/utils/errors.ts` with custom error types (`SyncError`, `ApiError`, `ValidationError`). Updated API clients to throw `ApiError` with status codes. Added helper methods like `isRateLimitError()`, `isServerError()`, and `isAuthError()`.

### Related

- Enables Issue #12: Limited Error Recovery

---

## Pagination Logic Duplication [Resolved ✅]

- **Severity**: Moderate
- **Effort**: Low
- **Estimated Time**: 1-2 hours
- **Files Affected**: `api/readwise.ts`, `api/reader.ts`
- **Dependencies**: None
- **Blocking**: None
- **Labels**: `maintainability`, `refactoring`
- **Related GitHub Issues**:
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026
- **Resolved**: January 13, 2026

### Description

Identical pagination logic exists in two places:
- `readwise.ts:125-135` (fetchAllBooks)
- `reader.ts:112-123` (fetchAllDocuments)

Both use the same do-while loop pattern with `nextPageCursor`. This duplication violates DRY and increases maintenance burden. Any changes to pagination logic must be made in two places.

### Resolution

Created `src/utils/pagination.ts` with a generic `fetchAllPaginated<T>()` function. Updated `fetchAllBooks`, `fetchAllDocuments`, and `fetchTags` to use this shared implementation.

### Related

- None

---

## Minor Issues 🟢

## Magic Numbers (3500ms) [Resolved ✅]

- **Severity**: Minor
- **Effort**: Very Low
- **Estimated Time**: 30 minutes
- **Files Affected**: `api/readwise.ts`, `api/reader.ts`
- **Dependencies**: None
- **Blocking**: None
- **Labels**: `maintainability`, `refactoring`
- **Related GitHub Issues**:
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026
- **Resolved**: January 13, 2026

### Description

The rate limiting interval of 3500ms is hardcoded as a magic number in two places:
- `api/readwise.ts:7`
- `api/reader.ts:7`

This makes the code less maintainable and self-documenting. Changing this value requires finding and updating it in multiple files.

### Resolution

Created `src/config/constants.ts` with `RATE_LIMITING.READWISE_REQUEST_INTERVAL_MS` and `RATE_LIMITING.READER_REQUEST_INTERVAL_MS` constants. Both API clients now import these values.

### Related

- None

---

## Extensive Console Logging [Open]

- **Severity**: Minor
- **Effort**: Medium
- **Estimated Time**: 2-4 hours
- **Files Affected**: All source files
- **Dependencies**: None
- **Blocking**: None
- **Labels**: `maintainability`, `production`
- **Related GitHub Issues**: 
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026

### Description

Debug-level console.log statements are scattered throughout the codebase with no proper logging framework. This creates several problems:
- No way to control log levels (debug, info, warn, error)
- Logs clutter production output
- No structured logging for easier parsing
- Difficult to disable in production builds
- No correlation IDs for tracking sync operations

### Proposed Solution

1. Implement a proper logging utility with log levels
2. Add configuration to control log verbosity
3. Use structured logging (JSON format) for production
4. Replace all console.log statements with logger calls
5. Add correlation IDs for tracking sync operations

```typescript
// utils/logger.ts
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

class Logger {
  private level = LogLevel.INFO;

  setLevel(level: LogLevel) {
    this.level = level;
  }

  private format(level: string, message: string, meta?: any): string {
    const timestamp = new Date().toISOString();
    const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] [${level}] ${message}${metaStr}`;
  }

  debug(message: string, meta?: any) {
    if (this.level <= LogLevel.DEBUG) {
      console.log(this.format('DEBUG', message, meta));
    }
  }

  info(message: string, meta?: any) {
    if (this.level <= LogLevel.INFO) {
      console.log(this.format('INFO', message, meta));
    }
  }

  warn(message: string, meta?: any) {
    if (this.level <= LogLevel.WARN) {
      console.warn(this.format('WARN', message, meta));
    }
  }

  error(message: string, meta?: any) {
    if (this.level <= LogLevel.ERROR) {
      console.error(this.format('ERROR', message, meta));
    }
  }
}

export const logger = new Logger();

// Set log level based on environment or settings
if (process.env.NODE_ENV === 'production') {
  logger.setLevel(LogLevel.INFO);
} else {
  logger.setLevel(LogLevel.DEBUG);
}
```

### Related

- None

---

## Missing Input Validation [Open]

- **Severity**: Minor
- **Effort**: Medium
- **Estimated Time**: 2-4 hours
- **Files Affected**: All `api/*.ts`, `sync/*.ts`
- **Dependencies**: Issue #5
- **Blocking**: None
- **Labels**: `security`, `testing`, `refactoring`
- **Related GitHub Issues**: 
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026

### Description

The code does not validate:
- API response structure before using data
- Required fields before accessing them
- Data types before operations
- String lengths before truncation
- URL formats before making requests
- HTML content before conversion

This can lead to runtime errors, security vulnerabilities, and data corruption.

### Proposed Solution

1. Create validation utility functions for common patterns
2. Add runtime type checking for API responses
3. Validate required fields early in the processing pipeline
4. Add Zod or similar schema validation library
5. Add validation tests for edge cases

```typescript
// utils/validation.ts
import z from 'zod';

// Define schemas for API responses
export const ReadwiseHighlightSchema = z.object({
  id: z.number(),
  text: z.string().min(1),
  note: z.string().nullable(),
  location: z.number().nullable(),
  location_type: z.string(),
  highlighted_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  url: z.string().url().nullable(),
  color: z.string(),
  book_id: z.number(),
  tags: z.array(z.object({
    id: z.number(),
    name: z.string(),
  })),
  is_favorite: z.boolean(),
  is_discard: z.boolean(),
  readwise_url: z.string().url(),
  external_id: z.string().nullable(),
  end_location: z.number().nullable(),
});

export const ReadwiseBookSchema = z.object({
  user_book_id: z.number(),
  title: z.string().min(1),
  author: z.string(),
  readable_title: z.string(),
  source: z.string(),
  cover_image_url: z.string().url(),
  unique_url: z.string().url(),
  book_tags: z.array(z.object({
    id: z.number(),
    name: z.string(),
  })),
  category: z.enum(['books', 'articles', 'tweets', 'supplementals', 'podcasts']),
  document_note: z.string().nullable(),
  summary: z.string().nullable(),
  readwise_url: z.string().url(),
  source_url: z.string().url().nullable(),
  asin: z.string().nullable(),
  highlights: z.array(ReadwiseHighlightSchema),
  is_deleted: z.boolean().optional(),
  external_id: z.string().nullable(),
});

// Validate function
export function validateReadwiseBook(data: unknown): ReadwiseBook {
  return ReadwiseBookSchema.parse(data);
}
```

### Related

- Depends on Issue #5: Complex HTML→Markdown Conversion

---

## Hardcoded Strings [Resolved ✅]

- **Severity**: Minor
- **Effort**: Low
- **Estimated Time**: 1-2 hours
- **Files Affected**: `joplin/noteManager.ts`
- **Dependencies**: None
- **Blocking**: None
- **Labels**: `maintainability`, `refactoring`
- **Related GitHub Issues**:
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026
- **Resolved**: January 13, 2026

### Description

String literals are hardcoded without using constants, making the code harder to maintain and modify. Examples:
- `noteManager.ts:5-6`: Source prefixes "readwise:" and "reader:"
- Potential other hardcoded strings throughout the codebase

### Resolution

Added `SOURCE_PREFIXES` to `src/config/constants.ts` with `READWISE` and `READER` prefixes. Updated `noteManager.ts` to import and use these constants.

### Related

- None

---

## Limited Error Recovery [Open]

- **Severity**: Minor
- **Effort**: High
- **Estimated Time**: 1-2 days
- **Files Affected**: `sync/syncManager.ts`
- **Dependencies**: Issue #6
- **Blocking**: None
- **Labels**: `architecture`, `reliability`, `complex`
- **Related GitHub Issues**: 
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026

### Description

If a sync fails partway through (e.g., network error, API rate limit), there's no resume mechanism. The next sync will:
- Try to sync all items again
- Re-process items that were already successfully synced
- Potentially duplicate work
- Not know which items were already processed

This wastes API quota and increases sync times.

### Proposed Solution

1. Track sync progress in persistent storage
2. Implement checkpoint-based sync
3. On failure, resume from last successful checkpoint
4. Add retry logic with exponential backoff for individual items
5. Track per-item sync status (pending, success, failed, skipped)

```typescript
// sync/syncManager.ts
interface SyncCheckpoint {
  syncId: string;
  timestamp: number;
  highlightSync: {
    completed: number;
    failed: number[];
    lastBookId?: number;
  };
  documentSync: {
    completed: number;
    failed: string[];
    lastDocumentId?: string;
  };
}

export async function runSync(): Promise<SyncResult> {
  const syncId = generateSyncId();
  const checkpoint: SyncCheckpoint = {
    syncId,
    timestamp: Date.now(),
    highlightSync: { completed: 0, failed: [] },
    documentSync: { completed: 0, failed: [] },
  };

  try {
    // Load previous checkpoint if exists
    const previousCheckpoint = await loadCheckpoint();
    if (previousCheckpoint) {
      console.log(`Resuming from previous checkpoint: ${previousCheckpoint.syncId}`);
    }

    // Sync with checkpointing
    result.highlightResult = await syncHighlights(token, lastSyncTime, checkpoint.highlightSync);

    // Save checkpoint after each major phase
    await saveCheckpoint(checkpoint);
  } catch (error) {
    // Save checkpoint on failure for resume
    await saveCheckpoint(checkpoint);
    throw error;
  }

  return result;
}
```

### Related

- Depends on Issue #6: Inconsistent Error Handling

---

## No Retry Strategy [Open]

- **Severity**: Minor
- **Effort**: Medium
- **Estimated Time**: 2-4 hours
- **Files Affected**: `api/readwise.ts`, `api/reader.ts`
- **Dependencies**: Issue #1
- **Blocking**: None
- **Labels**: `reliability`, `performance`
- **Related GitHub Issues**: 
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026

### Description

The code only handles 429 rate limit errors with a retry-after delay. It doesn't handle:
- Network timeouts
- Transient network errors
- 5xx server errors
- DNS resolution failures
- Connection refused errors

These errors cause the entire sync to fail immediately without retry.

### Proposed Solution

1. Implement a generic retry wrapper with exponential backoff
2. Configure retry behavior for different error types
3. Add jitter to avoid thundering herd problem
4. Track retry attempts for monitoring
5. Add maximum retry limit

```typescript
// utils/retry.ts
export interface RetryOptions {
  maxRetries: number;
  baseDelayMs: number;
  maxDelayMs: number;
  shouldRetry: (error: unknown) => boolean;
  onRetry?: (error: unknown, attempt: number) => void;
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions
): Promise<T> {
  const {
    maxRetries = 3,
    baseDelayMs = 1000,
    maxDelayMs = 30000,
    shouldRetry,
    onRetry,
  } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === maxRetries || !shouldRetry(error)) {
        throw error;
      }

      // Exponential backoff with jitter
      const delay = Math.min(
        baseDelayMs * Math.pow(2, attempt) + Math.random() * 1000,
        maxDelayMs
      );

      console.log(`Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms`);
      onRetry?.(error, attempt + 1);

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

// Usage in API clients
const response = await withRetry(
  () => fetch(url.toString(), options),
  {
    maxRetries: 3,
    baseDelayMs: 1000,
    maxDelayMs: 30000,
    shouldRetry: (error) => {
      if (error instanceof ApiError) {
        // Retry on network errors, 5xx, 429
        return error.statusCode >= 500 ||
               error.statusCode === 429 ||
               error.isNetworkError();
      }
      return false;
    },
  }
);
```

### Related

- Depends on Issue #1: Duplicated Rate Limiting Logic

---

## Type Safety Gaps [Open]

- **Severity**: Minor
- **Effort**: Medium
- **Estimated Time**: 2-4 hours
- **Files Affected**: All TypeScript files
- **Dependencies**: None
- **Blocking**: None
- **Labels**: `testing`, `security`, `refactoring`
- **Related GitHub Issues**: 
- **Identified**: January 13, 2026
- **Last Updated**: January 13, 2026

### Description

The code has several type safety issues:
- Type assertions without validation (`as Promise<T>` in multiple places)
- Use of `any` type in some error handlers
- Missing null checks before accessing potentially null properties
- No runtime type checking for API responses
- Some functions don't have return types

### Proposed Solution

1. Add strict TypeScript compiler options
2. Replace `any` with proper types or unknown
3. Add null checks before accessing properties
4. Use type guards instead of assertions
5. Add runtime type validation (see Issue #10)
6. Ensure all functions have explicit return types

```typescript
// Enable strict mode in tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitThis": true,
    "strictFunctionTypes": true
  }
}

// Replace type assertions with type guards
function isReadwiseHighlight(data: unknown): data is ReadwiseHighlight {
  return (
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    typeof data.id === 'number' &&
    'text' in data &&
    typeof data.text === 'string'
    // ... other required properties
  );
}

// Safe property access
function getBookTitle(book: ReadwiseBook | null): string {
  return book?.title ?? 'Untitled';
}
```

### Related

- Related to Issue #10: Missing Input Validation

---

## Info Items ℹ️

*No info items at this time. This section will be used for very minor observations, style notes, and low-priority improvements.*

---

## Dependency Graph

```mermaid
graph TD
    A[Issue #1: Duplicated Rate Limiting] --> H[Issue #13: No Retry Strategy]
    B[Issue #5: HTML→Markdown Conversion] --> I[Issue #10: Missing Input Validation]
    C[Issue #6: Inconsistent Error Handling] --> J[Issue #12: Limited Error Recovery]
    D[Issue #3: Manual Folder Caching] --> E[Issue #2: No Cleanup of Deleted Items]
    
    style A fill:#f99
    style B fill:#ff9
    style C fill:#ff9
    style D fill:#f99
    style E fill:#f99
    style H fill:#9f9
    style I fill:#9f9
    style J fill:#9f9
```

---

## Labels Key

- `refactoring` - Code structure and DRY principle improvements
- `testing` - Testability and unit test concerns
- `security` - Security implications and vulnerabilities
- `performance` - Performance impacts and optimizations
- `maintainability` - Code maintenance and readability issues
- `architecture` - Architectural design concerns
- `data-integrity` - Data consistency and synchronization issues
- `reliability` - Reliability and robustness concerns
- `production` - Production readiness and deployment issues
- `complex` - High complexity implementations requiring careful design

---

## Prioritized Recommendations

### High Priority (Immediate Attention Required)

1. **Issue #1: Duplicated Rate Limiting Logic**
   - Low effort, high impact
   - Enables Issue #13 (retry strategy)
   - Violates DRY principle

2. **Issue #3: Manual Folder Caching Issues**
   - Medium effort, critical impact
   - Blocks Issue #2 (deleted items cleanup)
   - Can cause data inconsistency

3. **Issue #2: No Cleanup of Deleted Items**
   - Very high effort, critical impact
   - Leads to accumulation of stale data
   - User-visible problem over time

### Medium Priority (Near-Term Work)

4. **Issue #5: Complex HTML→Markdown Conversion**
   - Low effort, moderate impact
   - Security risk with custom regex
   - Already identified improvement (turndown)

5. **Issue #4: Global State (isSyncing variable)**
   - Low effort, moderate impact
   - Testability improvement
   - Architecture concern

6. **Issue #6: Inconsistent Error Handling**
   - Medium effort, high impact
   - Enables Issue #12 (error recovery)
   - Improves maintainability

7. **Issue #7: Pagination Logic Duplication**
   - Low effort, moderate impact
   - Simple refactoring
   - Reduces maintenance burden

### Low Priority (Technical Debt Backlog)

8. **Issue #8: Magic Numbers (3500ms)**
   - Very low effort, low impact
   - Quick win for maintainability

9. **Issue #11: Hardcoded Strings**
   - Low effort, low impact
   - Simple refactoring

10. **Issue #13: No Retry Strategy**
    - Medium effort, moderate impact
    - Improves reliability
    - Depends on Issue #1

11. **Issue #10: Missing Input Validation**
    - Medium effort, moderate impact
    - Security improvement
    - Depends on Issue #5

12. **Issue #14: Type Safety Gaps**
    - Medium effort, moderate impact
    - Improves code quality
    - Related to Issue #10

13. **Issue #9: Extensive Console Logging**
    - Medium effort, low impact
    - Production readiness
    - Improves debuggability

14. **Issue #12: Limited Error Recovery**
    - High effort, moderate impact
    - Complex implementation
    - Depends on Issue #6

---

## Quick Summary for New Contributors

### Critical Issues (Start Here)
If you're new to the codebase, these are the most impactful issues to tackle:
1. **Issue #1** - Extract rate limiting to shared utility
2. **Issue #3** - Improve folder caching with invalidation
3. **Issue #2** - Implement deleted items cleanup

### Good First Issues
Beginner-friendly issues to get started:
1. **Issue #8** - Replace magic numbers with constants
2. **Issue #11** - Extract hardcoded strings to constants
3. **Issue #7** - Extract pagination logic to shared utility

### Complex Issues
These require careful design and testing:
1. **Issue #2** - Deleted items cleanup (3+ days)
2. **Issue #12** - Error recovery (1-2 days)

---

## Version History

### v1.1.0 - January 13, 2026
- Resolved 8 issues:
  - ✅ Issue #1: Duplicated Rate Limiting Logic → Created `src/utils/rateLimiter.ts`
  - ✅ Issue #3: Manual Folder Caching Issues → Added TTL-based invalidation
  - ✅ Issue #4: Global State (isSyncing) → Refactored to `SyncManager` class
  - ✅ Issue #5: Complex HTML→Markdown → Replaced with `turndown` library
  - ✅ Issue #6: Inconsistent Error Handling → Created `src/utils/errors.ts`
  - ✅ Issue #7: Pagination Logic Duplication → Created `src/utils/pagination.ts`
  - ✅ Issue #8: Magic Numbers → Created `src/config/constants.ts`
  - ✅ Issue #11: Hardcoded Strings → Added `SOURCE_PREFIXES` to constants
- New files created:
  - `src/config/constants.ts` - Centralized configuration constants
  - `src/utils/rateLimiter.ts` - Reusable rate limiting class
  - `src/utils/pagination.ts` - Generic pagination utility
  - `src/utils/errors.ts` - Custom error types
- Updated statistics: 6 open issues remaining (1 Critical, 5 Minor)

### v1.0.0 - January 13, 2026
- Initial creation of CODE_SMELLS.md
- Identified and documented 14 issues:
  - 3 Critical 🔴
  - 4 Moderate 🟡
  - 7 Minor 🟢
  - 0 Info ℹ️
- Created dependency graph showing issue relationships
- Established prioritization framework (High/Medium/Low)
- Added labels system with 10 categories
- Defined effort estimates for all issues
- Added status tracking (Open, Planned, Blocked, In Progress, In Review, Resolved, Won't Fix, Deferred)
- Created quick summary for new contributors

---

## How to Update This Document

1. **Adding New Issues**: Add to the appropriate section (Critical/Moderate/Minor/Info) using the standard template
2. **Updating Status**: Change status bracket when starting/completing work
3. **Adding Dependencies**: Update both the Dependencies/Blocking fields and the dependency graph
4. **Adding Related Issues**: Include any GitHub issue numbers or related code smells
5. **Updating Version History**: Add entries to the version history section when making significant changes

---

## Document Maintenance

- Review this document monthly
- Update status as issues are resolved
- Add new issues as they are discovered
- Keep effort estimates current based on actual work
- Ensure dependency graph remains accurate

---

*This document is a living resource for tracking technical debt and refactoring priorities. Please keep it updated as you work through the issues.*
