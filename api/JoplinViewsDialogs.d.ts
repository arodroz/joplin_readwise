export default class JoplinViewsDialogs {
  create(id: string): Promise<string>;
  setHtml(handle: string, html: string): Promise<void>;
  addScript(handle: string, scriptPath: string): Promise<void>;
  setButtons(handle: string, buttons: { id: string; title?: string }[]): Promise<void>;
  open(handle: string): Promise<{ id: string; formData?: any }>;
  setFitToContent(handle: string, fit: boolean): Promise<void>;
}
