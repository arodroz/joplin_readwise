// Template for Reader document notes
import { ReaderDocument } from '../api/reader';
import TurndownService from 'turndown';

// Configure turndown service for HTML to Markdown conversion
const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
});

// Custom rule for images to handle missing alt text
turndownService.addRule('images', {
  filter: 'img',
  replacement: function (_content, node) {
    // Use type assertion to access attributes - turndown uses domino internally
    const element = node as unknown as { getAttribute: (name: string) => string | null };
    const alt = element.getAttribute('alt') || '';
    const src = element.getAttribute('src') || '';
    return src ? `![${alt}](${src})` : '';
  },
});

/**
 * Convert HTML content to Markdown using turndown library
 */
function htmlToMarkdown(html: string): string {
  if (!html) return '';
  return turndownService.turndown(html);
}

function formatTags(tags: Record<string, string>): string {
  const tagNames = Object.values(tags);
  if (tagNames.length === 0) return '';
  return tagNames.map(t => `\`${t}\``).join(', ');
}

export function formatDocumentNote(doc: ReaderDocument): string {
  const lines: string[] = [];

  // Metadata section
  if (doc.author) {
    lines.push(`**Author:** ${doc.author}`);
  }
  if (doc.source_url) {
    lines.push(`**Source:** [${doc.source_url}](${doc.source_url})`);
  }
  if (doc.site_name) {
    lines.push(`**Site:** ${doc.site_name}`);
  }
  if (doc.reading_progress > 0) {
    lines.push(`**Reading Progress:** ${Math.round(doc.reading_progress * 100)}%`);
  }
  if (doc.word_count) {
    lines.push(`**Word Count:** ${doc.word_count.toLocaleString()}`);
  }
  if (doc.published_date) {
    lines.push(`**Published:** ${doc.published_date}`);
  }

  const tagsStr = formatTags(doc.tags);
  if (tagsStr) {
    lines.push(`**Tags:** ${tagsStr}`);
  }

  if (doc.summary) {
    lines.push('');
    lines.push(`**Summary:** ${doc.summary}`);
  }

  if (doc.notes) {
    lines.push('');
    lines.push('## Notes');
    lines.push('');
    lines.push(doc.notes);
  }

  // Content section
  if (doc.html_content) {
    lines.push('');
    lines.push('---');
    lines.push('');
    lines.push('## Content');
    lines.push('');
    lines.push(htmlToMarkdown(doc.html_content));
  }

  // Footer
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push(`*Synced from [Reader](${doc.url})*`);

  return lines.join('\n');
}

export function generateDocumentNoteTitle(doc: ReaderDocument): string {
  return doc.title || 'Untitled Document';
}
