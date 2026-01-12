// Template for Readwise highlight notes (one note per book/source)
import { ReadwiseBook, ReadwiseHighlight } from '../api/readwise';

function formatHighlight(highlight: ReadwiseHighlight): string {
  const parts: string[] = [];

  // Quote the highlight text
  parts.push(`> ${highlight.text.replace(/\n/g, '\n> ')}`);

  // Add metadata
  const meta: string[] = [];
  if (highlight.note) {
    meta.push(`**Note:** ${highlight.note}`);
  }
  if (highlight.location) {
    meta.push(`**Location:** ${highlight.location}`);
  }
  if (highlight.tags && highlight.tags.length > 0) {
    const tagNames = highlight.tags.map(t => `\`${t.name}\``).join(', ');
    meta.push(`**Tags:** ${tagNames}`);
  }
  if (highlight.color && highlight.color !== 'yellow') {
    meta.push(`**Color:** ${highlight.color}`);
  }

  if (meta.length > 0) {
    parts.push('');
    parts.push(meta.join(' | '));
  }

  return parts.join('\n');
}

export function formatHighlightNote(book: ReadwiseBook): string {
  const lines: string[] = [];

  // Metadata section
  if (book.author) {
    lines.push(`**Author:** ${book.author}`);
  }
  lines.push(`**Category:** ${book.category}`);
  if (book.source_url) {
    lines.push(`**Source:** [${book.source_url}](${book.source_url})`);
  }
  if (book.book_tags && book.book_tags.length > 0) {
    const tagNames = book.book_tags.map(t => `\`${t.name}\``).join(', ');
    lines.push(`**Tags:** ${tagNames}`);
  }
  if (book.document_note) {
    lines.push('');
    lines.push(`**Book Note:** ${book.document_note}`);
  }
  if (book.summary) {
    lines.push('');
    lines.push(`**Summary:** ${book.summary}`);
  }

  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Highlights');
  lines.push('');

  // Sort highlights by location if available
  const sortedHighlights = [...book.highlights].sort((a, b) => {
    return (a.location || 0) - (b.location || 0);
  });

  for (const highlight of sortedHighlights) {
    lines.push(formatHighlight(highlight));
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  // Footer with sync info
  lines.push(`*Synced from [Readwise](${book.readwise_url})*`);

  return lines.join('\n');
}

export function generateBookNoteTitle(book: ReadwiseBook): string {
  if (book.author) {
    return `${book.title} - ${book.author}`;
  }
  return book.title;
}
