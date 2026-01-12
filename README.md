# Joplin Readwise Sync

A Joplin plugin that syncs your Readwise highlights and Reader documents into Joplin with hierarchical notebook organization.

## Features

- **Sync Readwise highlights** - Books, articles, tweets, podcasts with all your highlights and notes
- **Sync Reader documents** - Full article content from your Reader inbox
- **Hierarchical organization** - Notebooks organized by category/location
- **Incremental sync** - After initial sync, only fetches updates
- **Automatic sync on startup** - Optional, configurable in settings

## Installation

### From file

1. Download the `.jpl` file from the releases
2. In Joplin, go to **Tools > Options > Plugins**
3. Click the gear icon and select "Install from file"
4. Select the downloaded `.jpl` file
5. Restart Joplin

### Development

1. Clone this repository
2. Run `npm install --ignore-scripts`
3. Run `npm run dist`
4. In Joplin, go to **Tools > Options > Plugins**
5. Under "Advanced settings", add the repository path to "Development plugins"
6. Restart Joplin

## Configuration

1. Get your Readwise access token from https://readwise.io/access_token
2. In Joplin, go to **Tools > Options > Readwise Sync**
3. Paste your API token
4. Configure sync options:
   - **Sync on startup** - Automatically sync when Joplin starts
   - **Sync Readwise highlights** - Enable/disable Readwise v2 sync
   - **Sync Reader documents** - Enable/disable Reader v3 sync

## Usage

- **Manual sync**: Go to **Tools > Sync Readwise & Reader**
- **Automatic sync**: Enable "Sync on startup" in settings

## What Gets Imported

### From Readwise (v2 API)

One note per book/source containing:
- Title, author, category, source URL
- Book-level tags and notes
- All highlights as blockquotes with:
  - Highlight text
  - Your notes
  - Location
  - Color
  - Tags

**Organized into notebooks:**
```
Readwise/
├── Books/
├── Articles/
├── Tweets/
├── Podcasts/
└── Supplementals/
```

### From Reader (v3 API)

One note per document containing:
- Title, author, site name, source URL
- Reading progress, word count
- Tags, notes, summary
- Full article content (converted to markdown)

**Organized by location:**
```
Reader/
├── New/        ← Saved items inbox (browser extension, email, uploads)
├── Later/      ← Items marked for later
├── Shortlist/  ← High priority items
├── Archive/    ← Completed items
└── Feed/       ← RSS subscription items
```

## Rate Limiting

The plugin respects Readwise API rate limits (20 requests/minute) by automatically throttling requests. The first sync with a large library may take several minutes.

## Development

```bash
npm install --ignore-scripts

# Build
npm run build    # Development build
npm run dist     # Full distribution with .jpl archive

# Testing
npm run test           # Run all tests
npm run test:watch     # Watch mode
npm run test:coverage  # With coverage report

# Linting
npm run lint       # Check for issues
npm run lint:fix   # Auto-fix issues

# Validate (lint + test)
npm run validate
```

## License

MIT
