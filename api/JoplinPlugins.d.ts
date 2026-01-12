export interface Plugin {
  id: string;
  contentScriptDir: string;
}

export interface Script {
  onStart?(event: any): Promise<void>;
}

export default class JoplinPlugins {
  register(script: Script): Promise<void>;
  dataDir(): Promise<string>;
}
