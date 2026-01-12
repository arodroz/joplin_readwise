import { formatHighlightNote, generateBookNoteTitle } from '../src/templates/highlightNote';
import { formatDocumentNote, generateDocumentNoteTitle } from '../src/templates/documentNote';
import { ReadwiseBook, ReadwiseHighlight } from '../src/api/readwise';
import { ReaderDocument } from '../src/api/reader';

describe('highlightNote templates', () => {
  const mockHighlight: ReadwiseHighlight = {
    id: 1,
    text: 'This is a highlight',
    note: 'My note',
    location: 42,
    location_type: 'page',
    highlighted_at: '2024-01-01T00:00:00Z',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    url: null,
    color: 'yellow',
    book_id: 1,
    tags: [{ id: 1, name: 'important' }],
    is_favorite: false,
    is_discard: false,
    readwise_url: 'https://readwise.io/highlight/1',
    external_id: null,
    end_location: null,
  };

  const mockBook: ReadwiseBook = {
    user_book_id: 1,
    title: 'Test Book',
    author: 'Test Author',
    readable_title: 'Test Book',
    source: 'kindle',
    cover_image_url: 'https://example.com/cover.jpg',
    unique_url: 'https://example.com/book',
    book_tags: [],
    category: 'books',
    document_note: null,
    summary: null,
    readwise_url: 'https://readwise.io/book/1',
    source_url: null,
    asin: null,
    highlights: [mockHighlight],
  };

  test('generateBookNoteTitle includes author', () => {
    const title = generateBookNoteTitle(mockBook);
    expect(title).toBe('Test Book - Test Author');
  });

  test('generateBookNoteTitle without author', () => {
    const bookNoAuthor = { ...mockBook, author: '' };
    const title = generateBookNoteTitle(bookNoAuthor);
    expect(title).toBe('Test Book');
  });

  test('formatHighlightNote contains highlight text', () => {
    const note = formatHighlightNote(mockBook);
    expect(note).toContain('This is a highlight');
  });

  test('formatHighlightNote contains author', () => {
    const note = formatHighlightNote(mockBook);
    expect(note).toContain('Test Author');
  });

  test('formatHighlightNote contains note', () => {
    const note = formatHighlightNote(mockBook);
    expect(note).toContain('My note');
  });

  test('formatHighlightNote contains tags', () => {
    const note = formatHighlightNote(mockBook);
    expect(note).toContain('important');
  });
});

describe('documentNote templates', () => {
  const mockDocument: ReaderDocument = {
    id: 'doc-1',
    url: 'https://reader.readwise.io/doc/1',
    source_url: 'https://example.com/article',
    title: 'Test Article',
    author: 'Article Author',
    source: 'web',
    category: 'article',
    location: 'later',
    tags: { tag1: 'tech' },
    site_name: 'Example Site',
    word_count: 1000,
    reading_progress: 0.5,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    published_date: '2024-01-01',
    summary: 'Article summary',
    image_url: null,
    parent_id: null,
    notes: 'My notes',
    first_opened_at: null,
    last_opened_at: null,
    saved_at: '2024-01-01T00:00:00Z',
    last_moved_at: null,
    html_content: '<p>Article content</p>',
  };

  test('generateDocumentNoteTitle returns title', () => {
    const title = generateDocumentNoteTitle(mockDocument);
    expect(title).toBe('Test Article');
  });

  test('generateDocumentNoteTitle fallback for empty title', () => {
    const docNoTitle = { ...mockDocument, title: '' };
    const title = generateDocumentNoteTitle(docNoTitle);
    expect(title).toBe('Untitled Document');
  });

  test('formatDocumentNote contains author', () => {
    const note = formatDocumentNote(mockDocument);
    expect(note).toContain('Article Author');
  });

  test('formatDocumentNote contains reading progress', () => {
    const note = formatDocumentNote(mockDocument);
    expect(note).toContain('50%');
  });

  test('formatDocumentNote contains word count', () => {
    const note = formatDocumentNote(mockDocument);
    expect(note).toContain('1,000');
  });

  test('formatDocumentNote converts HTML to markdown', () => {
    const note = formatDocumentNote(mockDocument);
    expect(note).toContain('Article content');
    expect(note).not.toContain('<p>');
  });

  test('formatDocumentNote contains notes', () => {
    const note = formatDocumentNote(mockDocument);
    expect(note).toContain('My notes');
  });
});
