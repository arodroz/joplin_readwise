import { MenuItemLocation, MenuItem, Disposable } from './types';

export default class JoplinViewsMenus {
  create(id: string, label: string, menuItems: MenuItem[], location?: MenuItemLocation): Promise<Disposable>;
}
