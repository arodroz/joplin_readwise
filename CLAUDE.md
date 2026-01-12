# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Joplin plugin that syncs Readwise highlights and Reader documents into Joplin with hierarchical notebook organization.

## Build Commands

```bash
# Install dependencies
npm install --ignore-scripts

# Build plugin (development)
npm run build

# Build full distribution with .jpl archive
npm run dist
```

The `.jpl` plugin file is created in `publish/com.github.joplin-readwise-sync.jpl`.

## Testing the Plugin

1. Open Joplin > Configuration > Plugins
2. Under "Advanced settings", add the project root path to "Development plugins"
3. Restart Joplin
4. Configure your Readwise API token in Settings > Readwise Sync
5. Use Tools > "Sync Readwise & Reader" to trigger manual sync

## Architecture

```
src/
├── index.ts              # Plugin entry point, registers commands
├── settings.ts           # Plugin settings (API token, sync options)
├── api/
│   ├── readwise.ts       # Readwise v2 API client (highlights/books)
│   └── reader.ts         # Reader v3 API client (documents)
├── sync/
│   ├── syncManager.ts    # Orchestrates sync, tracks state
│   ├── highlightSync.ts  # Syncs v2 highlights/books
│   └── documentSync.ts   # Syncs v3 Reader documents
├── joplin/
│   ├── folderManager.ts  # Creates/manages notebook hierarchy
│   └── noteManager.ts    # Creates/updates notes with upsert logic
└── templates/
    ├── highlightNote.ts  # Formats Readwise highlight notes
    └── documentNote.ts   # Formats Reader document notes
```

## Notebook Structure Created

```
Readwise/
├── Books/
├── Articles/
├── Tweets/
├── Podcasts/
└── Supplementals/

Reader/
├── New/
├── Later/
├── Shortlist/
├── Archive/
└── Feed/
```

## Key APIs Used

- **Readwise v2 API**: `GET /api/v2/export/` - fetches books with nested highlights
- **Reader v3 API**: `GET /api/v3/list/` - fetches documents with optional HTML content
- **Joplin Data API**: `joplin.data.get/post/put` - manages folders and notes
- **Joplin Settings API**: `joplin.settings.registerSettings` - plugin configuration

## Note Identification

Notes are identified by `source_url` field:
- Readwise books: `readwise:{user_book_id}`
- Reader documents: `reader:{document_id}`

This enables upsert behavior - existing notes are updated on subsequent syncs.
