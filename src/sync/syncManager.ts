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

export interface SyncStatus {
  isSyncing: boolean;
  syncId: string | null;
}

/**
 * SyncManager class that encapsulates sync state and operations.
 * Prevents concurrent syncs and provides status information.
 */
export class SyncManager {
  private isSyncing = false;
  private currentSyncId: string | null = null;

  /**
   * Generate a unique sync ID for tracking
   */
  private generateSyncId(): string {
    return `sync-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Get the current sync status
   */
  getStatus(): SyncStatus {
    return {
      isSyncing: this.isSyncing,
      syncId: this.currentSyncId,
    };
  }

  /**
   * Check if a sync is currently in progress
   */
  isSyncInProgress(): boolean {
    return this.isSyncing;
  }

  /**
   * Run the sync process
   */
  async runSync(): Promise<SyncResult> {
    if (this.isSyncing) {
      console.log('Sync already in progress, skipping...');
      return { success: false, error: 'Sync already in progress' };
    }

    this.isSyncing = true;
    this.currentSyncId = this.generateSyncId();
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
      this.isSyncing = false;
      this.currentSyncId = null;
    }
  }
}

// Singleton instance for backward compatibility
const syncManager = new SyncManager();

/**
 * Run the sync process (convenience function using singleton)
 */
export async function runSync(): Promise<SyncResult> {
  return syncManager.runSync();
}

/**
 * Check if a sync is currently in progress (convenience function using singleton)
 */
export function isSyncInProgress(): boolean {
  return syncManager.isSyncInProgress();
}

/**
 * Get the default sync manager instance
 */
export function getSyncManager(): SyncManager {
  return syncManager;
}
