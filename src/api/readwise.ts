// Readwise API v2 Client
// Documentation: https://readwise.io/api_deets

import { RateLimiter } from '../utils/rateLimiter';
import { fetchAllPaginated } from '../utils/pagination';
import { ApiError } from '../utils/errors';
import { RATE_LIMITING } from '../config/constants';

const BASE_URL = 'https://readwise.io/api/v2';

// Rate limiter instance for Readwise API
const rateLimiter = new RateLimiter(RATE_LIMITING.READWISE_REQUEST_INTERVAL_MS);

export interface ReadwiseHighlight {
  id: number;
  text: string;
  note: string | null;
  location: number;
  location_type: string;
  highlighted_at: string | null;
  created_at: string;
  updated_at: string;
  url: string | null;
  color: string;
  book_id: number;
  tags: Array<{ id: number; name: string }>;
  is_favorite: boolean;
  is_discard: boolean;
  readwise_url: string;
  external_id: string | null;
  end_location: number | null;
}

export interface ReadwiseBook {
  user_book_id: number;
  title: string;
  author: string;
  readable_title: string;
  source: string;
  cover_image_url: string;
  unique_url: string;
  book_tags: Array<{ id: number; name: string }>;
  category: 'books' | 'articles' | 'tweets' | 'supplementals' | 'podcasts';
  document_note: string | null;
  summary: string | null;
  readwise_url: string;
  source_url: string | null;
  asin: string | null;
  highlights: ReadwiseHighlight[];
  is_deleted?: boolean;
  external_id?: string | null;
}

export interface ReadwiseExportResponse {
  count: number;
  nextPageCursor: string | null;
  results: ReadwiseBook[];
}

async function makeRequest<T>(
  endpoint: string,
  token: string,
  params: Record<string, string> = {}
): Promise<T> {
  // Throttle requests to stay under rate limit
  await rateLimiter.throttle();

  const url = new URL(`${BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value) url.searchParams.append(key, value);
  });

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Authorization': `Token ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (response.status === 429) {
    const retryAfter = response.headers.get('Retry-After');
    const waitTime = retryAfter ? parseInt(retryAfter, 10) * 1000 : 60000;
    console.log(`Rate limited. Waiting ${waitTime}ms before retry...`);
    await new Promise(resolve => setTimeout(resolve, waitTime));
    return makeRequest<T>(endpoint, token, params);
  }

  if (!response.ok) {
    throw new ApiError(`Readwise API error: ${response.status} ${response.statusText}`, response.status);
  }

  return response.json() as Promise<T>;
}

export async function validateToken(token: string): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/auth/`, {
      method: 'GET',
      headers: {
        'Authorization': `Token ${token}`,
      },
    });
    return response.status === 204;
  } catch (error) {
    console.error('Token validation failed:', error);
    return false;
  }
}

export async function fetchAllBooks(
  token: string,
  updatedAfter?: string
): Promise<ReadwiseBook[]> {
  return fetchAllPaginated(
    async (cursor) => {
      const params: Record<string, string> = {};
      if (updatedAfter) params.updatedAfter = updatedAfter;
      if (cursor) params.pageCursor = cursor;
      return makeRequest<ReadwiseExportResponse>('/export/', token, params);
    },
    'books'
  );
}

export function categorizeBooks(books: ReadwiseBook[]): Map<string, ReadwiseBook[]> {
  const categorized = new Map<string, ReadwiseBook[]>();

  for (const book of books) {
    const category = book.category || 'supplementals';
    if (!categorized.has(category)) {
      categorized.set(category, []);
    }
    categorized.get(category)!.push(book);
  }

  return categorized;
}
