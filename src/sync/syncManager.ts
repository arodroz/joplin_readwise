// Sync Manager - Orchestrates the full sync process
import { validateToken } from '../api/readwise';
import { syncHighlights, HighlightSyncResult } from './highlightSync';
import { syncDocuments, DocumentSyncResult } from './documentSync';
import { clearFolderCache } from '../joplin/folderManager';
import {
  getApiToken,
  getSyncReadwiseHighlights,
  getSyncReaderDocuments,
  getLastSyncTime,
  setLastSyncTime,
} from '../settings';

export interface SyncResult {
  success: boolean;
  highlightResult?: HighlightSyncResult;
  documentResult?: DocumentSyncResult;
  error?: string;
}

let isSyncing = false;

export async function runSync(): Promise<SyncResult> {
  if (isSyncing) {
    console.log('Sync already in progress, skipping...');
    return { success: false, error: 'Sync already in progress' };
  }

  isSyncing = true;
  const result: SyncResult = { success: true };

  try {
    const token = await getApiToken();
    if (!token) {
      return {
        success: false,
        error: 'No API token configured. Please add your Readwise token in settings.',
      };
    }

    // Validate token
    console.log('Validating API token...');
    const isValid = await validateToken(token);
    if (!isValid) {
      return {
        success: false,
        error: 'Invalid API token. Please check your Readwise token in settings.',
      };
    }

    // Get last sync time for incremental sync
    const lastSyncTime = await getLastSyncTime();
    if (lastSyncTime) {
      console.log(`Performing incremental sync since ${lastSyncTime}`);
    } else {
      console.log('Performing full sync (first time)');
    }

    // Clear folder cache for fresh lookups
    await clearFolderCache();

    // Sync Readwise highlights if enabled
    const syncHighlightsEnabled = await getSyncReadwiseHighlights();
    if (syncHighlightsEnabled) {
      console.log('Starting Readwise highlights sync...');
      result.highlightResult = await syncHighlights(token, lastSyncTime || undefined);
      console.log(`Highlights sync complete: ${result.highlightResult.synced} synced, ${result.highlightResult.errors} errors`);
    }

    // Sync Reader documents if enabled
    const syncDocumentsEnabled = await getSyncReaderDocuments();
    if (syncDocumentsEnabled) {
      console.log('Starting Reader documents sync...');
      result.documentResult = await syncDocuments(token, lastSyncTime || undefined, true);
      console.log(`Documents sync complete: ${result.documentResult.synced} synced, ${result.documentResult.errors} errors`);
    }

    // Update last sync time
    const now = new Date().toISOString();
    await setLastSyncTime(now);
    console.log(`Sync completed at ${now}`);

    return result;
  } catch (error) {
    console.error('Sync failed:', error);
    return {
      success: false,
      error: `Sync failed: ${error}`,
    };
  } finally {
    isSyncing = false;
  }
}

export function isSyncInProgress(): boolean {
  return isSyncing;
}
