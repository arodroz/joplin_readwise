// Folder Manager - Creates and manages Joplin notebook hierarchy
import joplin from 'api';
import { FolderEntity } from 'api/types';
import { CACHE } from '../config/constants';

// Cache entry with timestamp for TTL-based invalidation
interface CacheEntry {
  folderId: string;
  timestamp: number;
}

// Cache folder IDs with TTL to minimize API calls
const folderCache = new Map<string, CacheEntry>();

export async function clearFolderCache(): Promise<void> {
  folderCache.clear();
}

/**
 * Check if a cache entry is still valid based on TTL
 */
function isCacheValid(entry: CacheEntry): boolean {
  return Date.now() - entry.timestamp < CACHE.FOLDER_TTL_MS;
}

async function getAllFolders(): Promise<FolderEntity[]> {
  const folders: FolderEntity[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const result = await joplin.data.get(['folders'], {
      fields: ['id', 'title', 'parent_id'],
      page,
      limit: 100,
    });

    folders.push(...result.items);
    hasMore = result.has_more;
    page++;
  }

  return folders;
}

async function findFolderByTitleAndParent(
  title: string,
  parentId: string | null,
  folders: FolderEntity[]
): Promise<FolderEntity | undefined> {
  return folders.find(
    (f) => f.title === title && (f.parent_id || null) === parentId
  );
}

async function createFolder(title: string, parentId: string | null): Promise<string> {
  const body: { title: string; parent_id?: string } = { title };
  if (parentId) body.parent_id = parentId;

  const result = await joplin.data.post(['folders'], null, body);
  return result.id;
}

export async function getOrCreateFolder(
  title: string,
  parentId: string | null = null
): Promise<string> {
  const cacheKey = `${parentId || 'root'}/${title}`;
  const cached = folderCache.get(cacheKey);

  // Check cache with TTL validation
  if (cached && isCacheValid(cached)) {
    return cached.folderId;
  }

  // Cache miss or expired, fetch from API
  const folders = await getAllFolders();
  const existing = await findFolderByTitleAndParent(title, parentId, folders);

  if (existing && existing.id) {
    folderCache.set(cacheKey, { folderId: existing.id, timestamp: Date.now() });
    return existing.id;
  }

  // Create new folder
  const newId = await createFolder(title, parentId);
  folderCache.set(cacheKey, { folderId: newId, timestamp: Date.now() });
  return newId;
}

export async function ensureFolderPath(path: string[]): Promise<string> {
  let parentId: string | null = null;

  for (const folderName of path) {
    parentId = await getOrCreateFolder(folderName, parentId);
  }

  return parentId!;
}

// Root folders for Readwise and Reader
export const ROOT_FOLDERS = {
  READWISE: 'Readwise',
  READER: 'Reader',
};

// Category subfolders for Readwise
export const READWISE_CATEGORIES = {
  books: 'Books',
  articles: 'Articles',
  tweets: 'Tweets',
  podcasts: 'Podcasts',
  supplementals: 'Supplementals',
};

// Location subfolders for Reader
export const READER_LOCATIONS = {
  new: 'New',
  later: 'Later',
  shortlist: 'Shortlist',
  archive: 'Archive',
  feed: 'Feed',
};

export async function getReadwiseCategoryFolder(
  category: keyof typeof READWISE_CATEGORIES
): Promise<string> {
  const categoryName = READWISE_CATEGORIES[category] || 'Supplementals';
  return ensureFolderPath([ROOT_FOLDERS.READWISE, categoryName]);
}

export async function getReaderLocationFolder(
  location: keyof typeof READER_LOCATIONS
): Promise<string> {
  const locationName = READER_LOCATIONS[location] || 'New';
  return ensureFolderPath([ROOT_FOLDERS.READER, locationName]);
}
