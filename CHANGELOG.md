# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
### Changed
### Fixed
### Removed

---

## [1.0.0] - 2025-01-12

### Added
- Initial release
- Sync Readwise highlights (v2 API) - books, articles, tweets, podcasts
- Sync Reader documents (v3 API) - with full HTML content
- Hierarchical notebook organization by category/location
- Incremental sync using `updatedAfter` timestamps
- Rate limiting to respect API limits (20 req/min)
- Sync on startup option
- Manual sync via Tools menu
- Settings for API token and sync preferences
