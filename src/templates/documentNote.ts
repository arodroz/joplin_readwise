// Template for Reader document notes
import { ReaderDocument } from '../api/reader';

function htmlToMarkdown(html: string): string {
  if (!html) return '';

  // Basic HTML to Markdown conversion
  // This is a simplified version - for production, consider using a library like turndown
  let md = html;

  // Remove script and style tags
  md = md.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  md = md.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');

  // Convert headers
  md = md.replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n');
  md = md.replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n');
  md = md.replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n');
  md = md.replace(/<h4[^>]*>(.*?)<\/h4>/gi, '#### $1\n\n');
  md = md.replace(/<h5[^>]*>(.*?)<\/h5>/gi, '##### $1\n\n');
  md = md.replace(/<h6[^>]*>(.*?)<\/h6>/gi, '###### $1\n\n');

  // Convert paragraphs
  md = md.replace(/<p[^>]*>(.*?)<\/p>/gi, '$1\n\n');

  // Convert line breaks
  md = md.replace(/<br\s*\/?>/gi, '\n');

  // Convert bold
  md = md.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
  md = md.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');

  // Convert italic
  md = md.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
  md = md.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');

  // Convert links
  md = md.replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)');

  // Convert images
  md = md.replace(/<img[^>]*src="([^"]*)"[^>]*alt="([^"]*)"[^>]*\/?>/gi, '![$2]($1)');
  md = md.replace(/<img[^>]*src="([^"]*)"[^>]*\/?>/gi, '![]($1)');

  // Convert lists
  md = md.replace(/<ul[^>]*>(.*?)<\/ul>/gis, (match, content) => {
    return content.replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n') + '\n';
  });
  md = md.replace(/<ol[^>]*>(.*?)<\/ol>/gis, (match, content) => {
    let index = 0;
    return content.replace(/<li[^>]*>(.*?)<\/li>/gi, () => {
      index++;
      return `${index}. $1\n`;
    }) + '\n';
  });

  // Convert blockquotes
  md = md.replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gis, '> $1\n\n');

  // Convert code blocks
  md = md.replace(/<pre[^>]*><code[^>]*>(.*?)<\/code><\/pre>/gis, '```\n$1\n```\n\n');
  md = md.replace(/<code[^>]*>(.*?)<\/code>/gi, '`$1`');

  // Remove remaining HTML tags
  md = md.replace(/<[^>]+>/g, '');

  // Decode HTML entities
  md = md.replace(/&nbsp;/g, ' ');
  md = md.replace(/&amp;/g, '&');
  md = md.replace(/&lt;/g, '<');
  md = md.replace(/&gt;/g, '>');
  md = md.replace(/&quot;/g, '"');
  md = md.replace(/&#39;/g, "'");

  // Clean up extra whitespace
  md = md.replace(/\n{3,}/g, '\n\n');
  md = md.trim();

  return md;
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
