import JoplinData from './JoplinData';
import JoplinPlugins from './JoplinPlugins';
import JoplinSettings from './JoplinSettings';
import JoplinCommands from './JoplinCommands';
import JoplinViews from './JoplinViews';
import JoplinWorkspace from './JoplinWorkspace';

export default class Joplin {
  get data(): JoplinData;
  get plugins(): JoplinPlugins;
  get settings(): JoplinSettings;
  get commands(): JoplinCommands;
  get views(): JoplinViews;
  get workspace(): JoplinWorkspace;
  require(path: string): any;
  versionInfo(): Promise<{ version: string; profileVersion: number; syncVersion: number }>;
}
