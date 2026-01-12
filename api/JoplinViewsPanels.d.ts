export default class JoplinViewsPanels {
  create(id: string): Promise<string>;
  setHtml(handle: string, html: string): Promise<void>;
  addScript(handle: string, scriptPath: string): Promise<void>;
  show(handle: string, show?: boolean): Promise<void>;
  hide(handle: string): Promise<void>;
  visible(handle: string): Promise<boolean>;
  onMessage(handle: string, callback: (message: any) => void): Promise<void>;
  postMessage(handle: string, message: any): Promise<void>;
}
