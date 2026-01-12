// Joplin Plugin API Types
// Based on Joplin Plugin API v2.8+

export enum SettingItemType {
  Int = 1,
  String = 2,
  Bool = 3,
  Array = 4,
  Object = 5,
  Button = 6,
}

export enum SettingItemSubType {
  FilePathAndArgs = 'file_path_and_args',
  FilePath = 'file_path',
  DirectoryPath = 'directory_path',
}

export enum SettingStorage {
  Database = 1,
  File = 2,
}

export interface SettingItem {
  value: any;
  type: SettingItemType;
  public?: boolean;
  label?: string;
  description?: string;
  isEnum?: boolean;
  section?: string;
  options?: Record<string, string>;
  appTypes?: string[];
  secure?: boolean;
  advanced?: boolean;
  minimum?: number;
  maximum?: number;
  step?: number;
  subType?: SettingItemSubType;
  storage?: SettingStorage;
}

export interface SettingSection {
  label: string;
  iconName?: string;
  description?: string;
  name?: string;
}

export enum MenuItemLocation {
  File = 'file',
  Edit = 'edit',
  View = 'view',
  Note = 'note',
  Tools = 'tools',
  Help = 'help',
  Context = 'context',
  NoteListContextMenu = 'noteListContextMenu',
  EditorContextMenu = 'editorContextMenu',
  FolderContextMenu = 'folderContextMenu',
  TagContextMenu = 'tagContextMenu',
}

export interface MenuItem {
  commandName?: string;
  accelerator?: string;
  label?: string;
  submenu?: MenuItem[];
}

export interface Command {
  name: string;
  label?: string;
  iconName?: string;
  execute?: (...args: any[]) => Promise<any>;
  enabledCondition?: string;
}

export type Path = string[];

export interface Disposable {
  dispose(): void;
}

// Data API types
export interface PaginatedResults<T> {
  items: T[];
  has_more: boolean;
}

export interface FolderEntity {
  id?: string;
  title?: string;
  parent_id?: string;
  created_time?: number;
  updated_time?: number;
  user_created_time?: number;
  user_updated_time?: number;
  encryption_cipher_text?: string;
  encryption_applied?: number;
  is_shared?: number;
  share_id?: string;
  master_key_id?: string;
  icon?: string;
  type_?: number;
}

export interface NoteEntity {
  id?: string;
  parent_id?: string;
  title?: string;
  body?: string;
  created_time?: number;
  updated_time?: number;
  is_conflict?: number;
  latitude?: number;
  longitude?: number;
  altitude?: number;
  author?: string;
  source_url?: string;
  is_todo?: number;
  todo_due?: number;
  todo_completed?: number;
  source?: string;
  source_application?: string;
  application_data?: string;
  order?: number;
  user_created_time?: number;
  user_updated_time?: number;
  encryption_cipher_text?: string;
  encryption_applied?: number;
  markup_language?: number;
  is_shared?: number;
  share_id?: string;
  conflict_original_id?: string;
  master_key_id?: string;
  user_data?: string;
  type_?: number;
}

export interface TagEntity {
  id?: string;
  title?: string;
  created_time?: number;
  updated_time?: number;
  user_created_time?: number;
  user_updated_time?: number;
  encryption_cipher_text?: string;
  encryption_applied?: number;
  is_shared?: number;
  parent_id?: string;
  type_?: number;
}
