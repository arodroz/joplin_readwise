import joplin from 'api';
import { MenuItemLocation } from 'api/types';
import { registerSettings, getSyncOnStartup, getApiToken } from './settings';
import { runSync } from './sync/syncManager';

joplin.plugins.register({
  onStart: async function () {
    console.log('Readwise Sync plugin starting...');

    // Register settings
    await registerSettings();

    // Register sync command
    await joplin.commands.register({
      name: 'readwiseSync.syncNow',
      label: 'Sync Readwise & Reader',
      iconName: 'fas fa-sync',
      execute: async () => {
        console.log('Manual sync triggered');
        const result = await runSync();

        if (result.success) {
          const highlightCount = result.highlightResult?.synced || 0;
          const docCount = result.documentResult?.synced || 0;
          const errorCount = (result.highlightResult?.errors || 0) + (result.documentResult?.errors || 0);

          let message = `Sync complete!\n`;
          message += `- Readwise: ${highlightCount} books synced\n`;
          message += `- Reader: ${docCount} documents synced`;
          if (errorCount > 0) {
            message += `\n- Errors: ${errorCount}`;
          }

          console.log(message);
        } else {
          console.error(`Sync failed: ${result.error}`);
        }
      },
    });

    // Add menu item under Tools
    await joplin.views.menuItems.create(
      'readwiseSync.menuItem',
      'readwiseSync.syncNow',
      MenuItemLocation.Tools
    );

    // Run sync on startup if enabled
    const syncOnStartup = await getSyncOnStartup();
    const token = await getApiToken();

    if (syncOnStartup && token) {
      console.log('Running sync on startup...');
      // Delay startup sync slightly to let Joplin finish loading
      setTimeout(async () => {
        const result = await runSync();
        if (result.success) {
          console.log('Startup sync completed successfully');
        } else {
          console.error('Startup sync failed:', result.error);
        }
      }, 3000);
    } else if (syncOnStartup && !token) {
      console.log('Sync on startup enabled but no token configured');
    }

    console.log('Readwise Sync plugin started');
  },
});
