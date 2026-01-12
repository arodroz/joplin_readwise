# Publishing the Plugin

This guide explains how to publish the plugin to the official Joplin plugin repository via npm.

## Prerequisites

1. An npm account - create one at https://www.npmjs.com/signup
2. npm CLI logged in: `npm login`

## Pre-publish Checklist

### 1. Verify package.json

Ensure these fields are correct:

```json
{
  "name": "joplin-plugin-readwise-sync",  // Must start with "joplin-plugin-"
  "version": "1.0.0",                      // Increment for each release
  "keywords": ["joplin-plugin"],           // Required for auto-pickup
  ...
}
```

### 2. Verify manifest.json matches

In `src/manifest.json`, ensure the version matches `package.json`:

```json
{
  "version": "1.0.0",
  ...
}
```

### 3. Build the plugin

```bash
npm run dist
```

Verify these files exist in `publish/`:
- `com.github.joplin-readwise-sync.jpl`
- `com.github.joplin-readwise-sync.json`

## Publishing

### First time publish

```bash
npm publish --access public
```

### Updating an existing plugin

1. Make your code changes
2. Update `CHANGELOG.md` with your changes under `[Unreleased]`
3. Bump version (this auto-syncs manifest.json, builds, commits, and pushes):
   ```bash
   npm version patch -m "Release %s"   # bug fixes
   npm version minor -m "Release %s"   # new features
   npm version major -m "Release %s"   # breaking changes
   ```
4. Move changelog entries from `[Unreleased]` to new version section
5. Publish: `npm publish`

### Pre-publish checks

Before publishing, the following checks run automatically:
- ✓ `package.json` and `manifest.json` versions match
- ✓ `CHANGELOG.md` has entry for current version
- ✓ Plugin is built (`.jpl` file exists)

If any check fails, publishing is blocked with instructions to fix.

## After Publishing

1. The [Joplin plugin repository](https://github.com/joplin/plugins) updates automatically every 30 minutes
2. Your plugin will appear in Joplin's **Tools > Options > Plugins** search
3. Check https://joplinapp.org/plugins/ to verify it's listed

## Troubleshooting

### Plugin not appearing in repository

- Verify `package.json` name starts with `joplin-plugin-`
- Verify `keywords` includes `"joplin-plugin"`
- Verify `publish/` contains `.jpl` and `.json` files
- Wait up to 30 minutes for the repository to update

### Version not updating

- Ensure versions match in both `package.json` and `src/manifest.json`
- The repository script compares versions to decide if an update is needed

## Versioning

Use [semantic versioning](https://semver.org/):
- **MAJOR** (1.0.0 → 2.0.0): Breaking changes
- **MINOR** (1.0.0 → 1.1.0): New features, backward compatible
- **PATCH** (1.0.0 → 1.0.1): Bug fixes

### Version bump commands

```bash
# Patch release (bug fixes): 1.0.0 → 1.0.1
npm version patch -m "Release %s"

# Minor release (new features): 1.0.0 → 1.1.0
npm version minor -m "Release %s"

# Major release (breaking changes): 1.0.0 → 2.0.0
npm version major -m "Release %s"
```

These commands automatically:
1. Bump version in `package.json`
2. Sync version to `src/manifest.json`
3. Build the plugin (`npm run dist`)
4. Create a git commit and tag
5. Push to remote with tags

### Manual version update

If you need to set a specific version:

```bash
npm version 1.2.3 -m "Release %s"
```

## Resources

- [Official Joplin Plugin Repository](https://github.com/joplin/plugins)
- [Joplin Forum - Plugin Publishing](https://discourse.joplinapp.org/t/official-joplin-plugin-repository-is-now-ready-if-you-are-developing-a-plugin-please-read-on/13635)
- [npm Publishing Guide](https://docs.npmjs.com/cli/v8/commands/npm-publish)
