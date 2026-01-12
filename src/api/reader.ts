// Reader API v3 Client
// Documentation: https://readwise.io/reader_api

const BASE_URL = 'https://readwise.io/api/v3';

// Rate limiting: 20 requests per minute = 1 request per 3 seconds
const MIN_REQUEST_INTERVAL_MS = 3500; // 3.5 seconds to be safe
let lastRequestTime = 0;

async function throttle(): Promise<void> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL_MS) {
    const waitTime = MIN_REQUEST_INTERVAL_MS - timeSinceLastRequest;
    console.log(`Rate limiting: waiting ${waitTime}ms before next request...`);
    await new Promise(resolve => setTimeout(resolve, waitTime));
  }
  lastRequestTime = Date.now();
}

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
  await throttle();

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
    throw new Error(`Reader API error: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchAllDocuments(
  token: string,
  updatedAfter?: string,
  withHtmlContent: boolean = true
): Promise<ReaderDocument[]> {
  const allDocuments: ReaderDocument[] = [];
  let cursor: string | null = null;

  do {
    const params: Record<string, string> = {};
    if (updatedAfter) params.updatedAfter = updatedAfter;
    if (cursor) params.pageCursor = cursor;
    if (withHtmlContent) params.withHtmlContent = 'true';

    const response = await makeRequest<ReaderListResponse>('/list/', token, params);
    allDocuments.push(...response.results);
    cursor = response.nextPageCursor;

    console.log(`Fetched ${allDocuments.length} documents so far...`);
  } while (cursor);

  return allDocuments;
}

export async function fetchTags(token: string): Promise<ReaderTag[]> {
  const allTags: ReaderTag[] = [];
  let cursor: string | null = null;

  do {
    const params: Record<string, string> = {};
    if (cursor) params.pageCursor = cursor;

    const response = await makeRequest<ReaderTagsResponse>('/tags/', token, params);
    allTags.push(...response.results);
    cursor = response.nextPageCursor;
  } while (cursor);

  return allTags;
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
