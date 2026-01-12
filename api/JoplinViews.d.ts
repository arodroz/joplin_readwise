import JoplinViewsMenuItems from './JoplinViewsMenuItems';
import JoplinViewsMenus from './JoplinViewsMenus';
import JoplinViewsDialogs from './JoplinViewsDialogs';
import JoplinViewsPanels from './JoplinViewsPanels';
import JoplinViewsToolbarButtons from './JoplinViewsToolbarButtons';

export default class JoplinViews {
  get menuItems(): JoplinViewsMenuItems;
  get menus(): JoplinViewsMenus;
  get dialogs(): JoplinViewsDialogs;
  get panels(): JoplinViewsPanels;
  get toolbarButtons(): JoplinViewsToolbarButtons;
}
