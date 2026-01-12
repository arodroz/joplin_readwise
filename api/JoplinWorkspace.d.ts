import { NoteEntity, FolderEntity } from './types';

export default class JoplinWorkspace {
  onNoteSelectionChange(callback: (event: { value: string[] }) => void): Promise<void>;
  onNoteContentChange(callback: (event: { note: NoteEntity }) => void): Promise<void>;
  onSyncStart(callback: () => void): Promise<void>;
  onSyncComplete(callback: (event: { withErrors: boolean }) => void): Promise<void>;
  onNoteChange(callback: (event: { id: string; event: string }) => void): Promise<void>;
  onFolderChange(callback: (event: { id: string; event: string }) => void): Promise<void>;
  selectedNote(): Promise<NoteEntity>;
  selectedNoteIds(): Promise<string[]>;
  selectedFolder(): Promise<FolderEntity>;
}
