// Highlight Sync - Syncs Readwise v2 highlights/books to Joplin
import { fetchAllBooks, categorizeBooks, ReadwiseBook } from '../api/readwise';
import { getReadwiseCategoryFolder, READWISE_CATEGORIES } from '../joplin/folderManager';
import { createOrUpdateNote, sanitizeTitle } from '../joplin/noteManager';
import { formatHighlightNote, generateBookNoteTitle } from '../templates/highlightNote';

export interface HighlightSyncResult {
  synced: number;
  errors: number;
  errorMessages: string[];
}

export async function syncHighlights(
  token: string,
  updatedAfter?: string
): Promise<HighlightSyncResult> {
  const result: HighlightSyncResult = {
    synced: 0,
    errors: 0,
    errorMessages: [],
  };

  try {
    console.log('Fetching books from Readwise...');
    const books = await fetchAllBooks(token, updatedAfter);
    console.log(`Found ${books.length} books to sync`);

    // Filter out deleted books and books with no highlights
    const validBooks = books.filter(book => !book.is_deleted && book.highlights.length > 0);
    console.log(`${validBooks.length} books have highlights to sync`);

    // Categorize books
    const categorizedBooks = categorizeBooks(validBooks);

    // Sync each category
    for (const [category, categoryBooks] of categorizedBooks) {
      console.log(`Syncing ${categoryBooks.length} ${category}...`);

      try {
        const folderId = await getReadwiseCategoryFolder(
          category as keyof typeof READWISE_CATEGORIES
        );

        for (const book of categoryBooks) {
          try {
            await syncBook(book, folderId);
            result.synced++;
          } catch (error) {
            result.errors++;
            const msg = `Failed to sync "${book.title}": ${error}`;
            result.errorMessages.push(msg);
            console.error(msg);
          }
        }
      } catch (error) {
        result.errors++;
        const msg = `Failed to create folder for category "${category}": ${error}`;
        result.errorMessages.push(msg);
        console.error(msg);
      }
    }
  } catch (error) {
    result.errors++;
    result.errorMessages.push(`Failed to fetch books: ${error}`);
    console.error('Failed to fetch books:', error);
  }

  return result;
}

async function syncBook(book: ReadwiseBook, folderId: string): Promise<void> {
  const title = sanitizeTitle(generateBookNoteTitle(book));
  const body = formatHighlightNote(book);
  const sourceId = String(book.user_book_id);

  await createOrUpdateNote(folderId, title, body, sourceId, 'readwise');
}
