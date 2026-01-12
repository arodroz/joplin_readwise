import joplin from 'api';
import { SettingItemType } from 'api/types';

export const SETTINGS_SECTION = 'readwiseSync';

export enum SettingKeys {
  ApiToken = 'readwiseApiToken',
  SyncOnStartup = 'readwiseSyncOnStartup',
  LastSyncTime = 'readwiseLastSyncTime',
  SyncReadwiseHighlights = 'readwiseSyncHighlights',
  SyncReaderDocuments = 'readwiseSyncReaderDocuments',
}

export async function registerSettings(): Promise<void> {
  await joplin.settings.registerSection(SETTINGS_SECTION, {
    label: 'Readwise Sync',
    iconName: 'fas fa-book-reader',
    description: 'Configure Readwise and Reader synchronization',
  });

  await joplin.settings.registerSettings({
    [SettingKeys.ApiToken]: {
      value: '',
      type: SettingItemType.String,
      section: SETTINGS_SECTION,
      public: true,
      secure: true,
      label: 'Readwise API Token',
      description: 'Your Readwise access token from https://readwise.io/access_token',
    },
    [SettingKeys.SyncOnStartup]: {
      value: true,
      type: SettingItemType.Bool,
      section: SETTINGS_SECTION,
      public: true,
      label: 'Sync on startup',
      description: 'Automatically sync when Joplin starts',
    },
    [SettingKeys.SyncReadwiseHighlights]: {
      value: true,
      type: SettingItemType.Bool,
      section: SETTINGS_SECTION,
      public: true,
      label: 'Sync Readwise highlights',
      description: 'Sync highlights and books from Readwise (v2 API)',
    },
    [SettingKeys.SyncReaderDocuments]: {
      value: true,
      type: SettingItemType.Bool,
      section: SETTINGS_SECTION,
      public: true,
      label: 'Sync Reader documents',
      description: 'Sync documents from Readwise Reader (v3 API)',
    },
    [SettingKeys.LastSyncTime]: {
      value: '',
      type: SettingItemType.String,
      section: SETTINGS_SECTION,
      public: false,
      label: 'Last sync time',
      description: 'ISO timestamp of last successful sync (internal)',
    },
  });
}

export async function getApiToken(): Promise<string> {
  return await joplin.settings.value(SettingKeys.ApiToken);
}

export async function getSyncOnStartup(): Promise<boolean> {
  return await joplin.settings.value(SettingKeys.SyncOnStartup);
}

export async function getSyncReadwiseHighlights(): Promise<boolean> {
  return await joplin.settings.value(SettingKeys.SyncReadwiseHighlights);
}

export async function getSyncReaderDocuments(): Promise<boolean> {
  return await joplin.settings.value(SettingKeys.SyncReaderDocuments);
}

export async function getLastSyncTime(): Promise<string | null> {
  const value = await joplin.settings.value(SettingKeys.LastSyncTime);
  return value || null;
}

export async function setLastSyncTime(isoTimestamp: string): Promise<void> {
  await joplin.settings.setValue(SettingKeys.LastSyncTime, isoTimestamp);
}
