// Folder Manager - Creates and manages Joplin notebook hierarchy
import joplin from 'api';
import { FolderEntity } from 'api/types';

// Cache folder IDs to minimize API calls
const folderCache = new Map<string, string>();

export async function clearFolderCache(): Promise<void> {
  folderCache.clear();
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
  // Check cache first
  const cacheKey = `${parentId || 'root'}/${title}`;
  if (folderCache.has(cacheKey)) {
    return folderCache.get(cacheKey)!;
  }

  // Fetch all folders and search
  const folders = await getAllFolders();
  const existing = await findFolderByTitleAndParent(title, parentId, folders);

  if (existing && existing.id) {
    folderCache.set(cacheKey, existing.id);
    return existing.id;
  }

  // Create new folder
  const newId = await createFolder(title, parentId);
  folderCache.set(cacheKey, newId);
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
