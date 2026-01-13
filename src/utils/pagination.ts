// Pagination utility for fetching all items from paginated API endpoints

/**
 * Standard shape for paginated API responses from Readwise/Reader
 */
export interface PaginatedResponse<T> {
  count: number;
  nextPageCursor: string | null;
  results: T[];
}

/**
 * Fetch all items from a paginated API endpoint.
 * Handles the pagination loop automatically.
 *
 * @param fetcher Function that fetches a single page given a cursor
 * @param logPrefix Label for logging progress (e.g., "books", "documents")
 * @returns Array of all items from all pages
 *
 * @example
 * const allBooks = await fetchAllPaginated(
 *   async (cursor) => makeRequest('/export/', token, { pageCursor: cursor }),
 *   'books'
 * );
 */
export async function fetchAllPaginated<T>(
  fetcher: (cursor: string | null) => Promise<PaginatedResponse<T>>,
  logPrefix: string
): Promise<T[]> {
  const allItems: T[] = [];
  let cursor: string | null = null;

  do {
    const response = await fetcher(cursor);
    allItems.push(...response.results);
    cursor = response.nextPageCursor;
    console.log(`Fetched ${allItems.length} ${logPrefix} so far...`);
  } while (cursor);

  return allItems;
}
