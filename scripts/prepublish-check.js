/**
 * Pre-publish checks to ensure version and changelog are updated
 */

const fs = require('fs');
const path = require('path');

const packagePath = path.join(__dirname, '..', 'package.json');
const manifestPath = path.join(__dirname, '..', 'src', 'manifest.json');
const changelogPath = path.join(__dirname, '..', 'CHANGELOG.md');

const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const changelog = fs.readFileSync(changelogPath, 'utf8');

let errors = [];

// Check versions match
if (pkg.version !== manifest.version) {
  errors.push(`Version mismatch: package.json (${pkg.version}) != manifest.json (${manifest.version})`);
  errors.push('  Fix: Run "npm version <patch|minor|major>" to sync versions');
}

// Check changelog has entry for current version
if (!changelog.includes(`## [${pkg.version}]`)) {
  errors.push(`Changelog missing entry for version ${pkg.version}`);
  errors.push('  Fix: Add "## [' + pkg.version + ']" section to CHANGELOG.md');
}

// Check publish directory exists
const jplPath = path.join(__dirname, '..', 'publish', `${manifest.id}.jpl`);
if (!fs.existsSync(jplPath)) {
  errors.push('Plugin not built: .jpl file missing');
  errors.push('  Fix: Run "npm run dist" before publishing');
}

if (errors.length > 0) {
  console.error('\n❌ Pre-publish checks failed:\n');
  errors.forEach(e => console.error('  ' + e));
  console.error('\n');
  process.exit(1);
} else {
  console.log('✓ Pre-publish checks passed');
}
