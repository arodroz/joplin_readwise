// Document Sync - Syncs Reader v3 documents to Joplin
import { fetchAllDocuments, categorizeDocumentsByLocation, ReaderDocument } from '../api/reader';
import { getReaderLocationFolder, READER_LOCATIONS } from '../joplin/folderManager';
import { createOrUpdateNote, sanitizeTitle } from '../joplin/noteManager';
import { formatDocumentNote, generateDocumentNoteTitle } from '../templates/documentNote';

export interface DocumentSyncResult {
  synced: number;
  errors: number;
  errorMessages: string[];
}

export async function syncDocuments(
  token: string,
  updatedAfter?: string,
  withHtmlContent: boolean = true
): Promise<DocumentSyncResult> {
  const result: DocumentSyncResult = {
    synced: 0,
    errors: 0,
    errorMessages: [],
  };

  try {
    console.log('Fetching documents from Reader...');
    const documents = await fetchAllDocuments(token, updatedAfter, withHtmlContent);
    console.log(`Found ${documents.length} documents to sync`);

    // Categorize documents by location
    const categorizedDocs = categorizeDocumentsByLocation(documents);

    // Sync each location
    for (const [location, locationDocs] of categorizedDocs) {
      console.log(`Syncing ${locationDocs.length} documents in ${location}...`);

      try {
        const folderId = await getReaderLocationFolder(
          location as keyof typeof READER_LOCATIONS
        );

        for (const doc of locationDocs) {
          try {
            await syncDocument(doc, folderId);
            result.synced++;
          } catch (error) {
            result.errors++;
            const msg = `Failed to sync "${doc.title}": ${error}`;
            result.errorMessages.push(msg);
            console.error(msg);
          }
        }
      } catch (error) {
        result.errors++;
        const msg = `Failed to create folder for location "${location}": ${error}`;
        result.errorMessages.push(msg);
        console.error(msg);
      }
    }
  } catch (error) {
    result.errors++;
    result.errorMessages.push(`Failed to fetch documents: ${error}`);
    console.error('Failed to fetch documents:', error);
  }

  return result;
}

async function syncDocument(doc: ReaderDocument, folderId: string): Promise<void> {
  const title = sanitizeTitle(generateDocumentNoteTitle(doc));
  const body = formatDocumentNote(doc);
  const sourceId = doc.id;

  await createOrUpdateNote(folderId, title, body, sourceId, 'reader');
}
