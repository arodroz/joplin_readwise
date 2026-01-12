import { categorizeBooks, ReadwiseBook } from '../src/api/readwise';
import { categorizeDocumentsByLocation, getLocationDisplayName, ReaderDocument } from '../src/api/reader';

describe('readwise API utilities', () => {
  const createMockBook = (category: ReadwiseBook['category']): ReadwiseBook => ({
    user_book_id: Math.random(),
    title: 'Test',
    author: 'Author',
    readable_title: 'Test',
    source: 'kindle',
    cover_image_url: '',
    unique_url: '',
    book_tags: [],
    category,
    document_note: null,
    summary: null,
    readwise_url: '',
    source_url: null,
    asin: null,
    highlights: [],
  });

  test('categorizeBooks groups by category', () => {
    const books = [
      createMockBook('books'),
      createMockBook('books'),
      createMockBook('articles'),
      createMockBook('tweets'),
    ];

    const categorized = categorizeBooks(books);

    expect(categorized.get('books')?.length).toBe(2);
    expect(categorized.get('articles')?.length).toBe(1);
    expect(categorized.get('tweets')?.length).toBe(1);
  });

  test('categorizeBooks handles empty array', () => {
    const categorized = categorizeBooks([]);
    expect(categorized.size).toBe(0);
  });
});

describe('reader API utilities', () => {
  const createMockDoc = (location: ReaderDocument['location']): ReaderDocument => ({
    id: String(Math.random()),
    url: '',
    source_url: '',
    title: 'Test',
    author: null,
    source: 'web',
    category: 'article',
    location,
    tags: {},
    site_name: null,
    word_count: null,
    reading_progress: 0,
    created_at: '',
    updated_at: '',
    published_date: null,
    summary: null,
    image_url: null,
    parent_id: null,
    notes: null,
    first_opened_at: null,
    last_opened_at: null,
    saved_at: '',
    last_moved_at: null,
  });

  test('categorizeDocumentsByLocation groups by location', () => {
    const docs = [
      createMockDoc('new'),
      createMockDoc('new'),
      createMockDoc('later'),
      createMockDoc('archive'),
    ];

    const categorized = categorizeDocumentsByLocation(docs);

    expect(categorized.get('new')?.length).toBe(2);
    expect(categorized.get('later')?.length).toBe(1);
    expect(categorized.get('archive')?.length).toBe(1);
  });

  test('categorizeDocumentsByLocation handles empty array', () => {
    const categorized = categorizeDocumentsByLocation([]);
    expect(categorized.size).toBe(0);
  });

  test('getLocationDisplayName returns correct names', () => {
    expect(getLocationDisplayName('new')).toBe('New');
    expect(getLocationDisplayName('later')).toBe('Later');
    expect(getLocationDisplayName('shortlist')).toBe('Shortlist');
    expect(getLocationDisplayName('archive')).toBe('Archive');
    expect(getLocationDisplayName('feed')).toBe('Feed');
  });
});
