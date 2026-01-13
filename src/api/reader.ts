// Reader API v3 Client
// Documentation: https://readwise.io/reader_api

import { RateLimiter } from '../utils/rateLimiter';
import { fetchAllPaginated } from '../utils/pagination';
import { ApiError } from '../utils/errors';
import { RATE_LIMITING } from '../config/constants';

const BASE_URL = 'https://readwise.io/api/v3';

// Rate limiter instance for Reader API
const rateLimiter = new RateLimiter(RATE_LIMITING.READER_REQUEST_INTERVAL_MS);

export type ReaderLocation = 'new' | 'later' | 'shortlist' | 'archive' | 'feed';
export type ReaderCategory = 'article' | 'email' | 'rss' | 'highlight' | 'note' | 'pdf' | 'epub' | 'tweet' | 'video';

export interface ReaderTag {
  key: string;
  name: string;
}

export interface ReaderDocument {
  id: string;
  url: string;
  source_url: string;
  title: string;
  author: string | null;
  source: string;
  category: ReaderCategory;
  location: ReaderLocation;
  tags: Record<string, string>;
  site_name: string | null;
  word_count: number | null;
  reading_progress: number;
  created_at: string;
  updated_at: string;
  published_date: string | null;
  summary: string | null;
  image_url: string | null;
  parent_id: string | null;
  notes: string | null;
  first_opened_at: string | null;
  last_opened_at: string | null;
  saved_at: string;
  last_moved_at: string | null;
  html_content?: string;
}

export interface ReaderListResponse {
  count: number;
  nextPageCursor: string | null;
  results: ReaderDocument[];
}

export interface ReaderTagsResponse {
  count: number;
  nextPageCursor: string | null;
  results: ReaderTag[];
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
    throw new ApiError(`Reader API error: ${response.status} ${response.statusText}`, response.status);
  }

  return response.json() as Promise<T>;
}

export async function fetchAllDocuments(
  token: string,
  updatedAfter?: string,
  withHtmlContent: boolean = true
): Promise<ReaderDocument[]> {
  return fetchAllPaginated(
    async (cursor) => {
      const params: Record<string, string> = {};
      if (updatedAfter) params.updatedAfter = updatedAfter;
      if (cursor) params.pageCursor = cursor;
      if (withHtmlContent) params.withHtmlContent = 'true';
      return makeRequest<ReaderListResponse>('/list/', token, params);
    },
    'documents'
  );
}

export async function fetchTags(token: string): Promise<ReaderTag[]> {
  return fetchAllPaginated(
    async (cursor) => {
      const params: Record<string, string> = {};
      if (cursor) params.pageCursor = cursor;
      return makeRequest<ReaderTagsResponse>('/tags/', token, params);
    },
    'tags'
  );
}

export function categorizeDocumentsByLocation(
  documents: ReaderDocument[]
): Map<ReaderLocation, ReaderDocument[]> {
  const categorized = new Map<ReaderLocation, ReaderDocument[]>();

  for (const doc of documents) {
    const location = doc.location || 'new';
    if (!categorized.has(location)) {
      categorized.set(location, []);
    }
    categorized.get(location)!.push(doc);
  }

  return categorized;
}

export function getLocationDisplayName(location: ReaderLocation): string {
  const names: Record<ReaderLocation, string> = {
    new: 'New',
    later: 'Later',
    shortlist: 'Shortlist',
    archive: 'Archive',
    feed: 'Feed',
  };
  return names[location] || location;
}
