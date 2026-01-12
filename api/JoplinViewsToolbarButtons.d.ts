import { Disposable } from './types';

export enum ToolbarButtonLocation {
  NoteToolbar = 'noteToolbar',
  EditorToolbar = 'editorToolbar',
}

export default class JoplinViewsToolbarButtons {
  create(id: string, commandName: string, location: ToolbarButtonLocation): Promise<Disposable>;
}
