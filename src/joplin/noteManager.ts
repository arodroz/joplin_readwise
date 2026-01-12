// Note Manager - Creates and updates Joplin notes
import joplin from 'api';

// Source ID prefix to identify notes created by this plugin
const SOURCE_PREFIX_READWISE = 'readwise:';
const SOURCE_PREFIX_READER = 'reader:';

interface NoteSearchResult {
  id: string;
  title: string;
  source_url: string | null;
}

async function findNoteBySourceUrl(sourceUrl: string): Promise<NoteSearchResult | null> {
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const result = await joplin.data.get(['notes'], {
      fields: ['id', 'title', 'source_url'],
      page,
      limit: 100,
    });

    for (const note of result.items) {
      if (note.source_url === sourceUrl) {
        return note;
      }
    }

    hasMore = result.has_more;
    page++;
  }

  return null;
}

export async function createOrUpdateNote(
  folderId: string,
  title: string,
  body: string,
  sourceId: string,
  sourceType: 'readwise' | 'reader'
): Promise<string> {
  const prefix = sourceType === 'readwise' ? SOURCE_PREFIX_READWISE : SOURCE_PREFIX_READER;
  const sourceUrl = `${prefix}${sourceId}`;

  // Try to find existing note by source_url
  const existing = await findNoteBySourceUrl(sourceUrl);

  if (existing) {
    // Update existing note
    await joplin.data.put(['notes', existing.id], null, {
      title,
      body,
      parent_id: folderId,
    });
    console.log(`Updated note: ${title}`);
    return existing.id;
  }

  // Create new note
  const result = await joplin.data.post(['notes'], null, {
    title,
    body,
    parent_id: folderId,
    source_url: sourceUrl,
  });

  console.log(`Created note: ${title}`);
  return result.id;
}

export async function deleteNoteBySourceUrl(sourceUrl: string): Promise<boolean> {
  const existing = await findNoteBySourceUrl(sourceUrl);
  if (existing) {
    await joplin.data.delete(['notes', existing.id]);
    console.log(`Deleted note: ${existing.title}`);
    return true;
  }
  return false;
}

export function sanitizeTitle(title: string): string {
  // Remove or replace characters that might cause issues in note titles
  return title
    .replace(/[<>:"/\\|?*]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 200); // Limit title length
}
