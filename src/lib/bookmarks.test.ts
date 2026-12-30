import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { formatBookmark, loadBookmarks, normalizeUrl } from './bookmarks.ts';

test('normalizes URLs with and without https to the same value', () => {
  assert.equal(normalizeUrl(' www.example.com '), 'https://www.example.com');
  assert.equal(normalizeUrl('https://www.example.com'), normalizeUrl('www.example.com'));
  assert.equal(normalizeUrl('http://example.com/a?q=1'), 'http://example.com/a?q=1');
  assert.throws(() => normalizeUrl('javascript://example.com'), TypeError);
  assert.throws(() => normalizeUrl(''), TypeError);
});

test('recovers from empty, corrupted, legacy, and non-array storage', () => {
  for (const raw of [null, '', '{bad json', '"https://example.com"', '{}', 'null', '42']) {
    assert.deepEqual(loadBookmarks(raw), []);
  }
  assert.deepEqual(loadBookmarks(JSON.stringify(['https://example.com', { originalUrl: 'example.com', shortUrl: 'mona-123' }])), []);
});

test('drops malformed entries and keeps valid, safe bookmarks', () => {
  const raw = JSON.stringify([
    { url: 'example.com', slug: 'mona-7fk2' },
    { url: 'javascript://example.com', slug: 'mona-bad' },
    { url: '', slug: 'mona-bad' },
    { url: 'https://example.com', slug: '<script>' },
    { url: 1, slug: 'mona-123' },
    null,
  ]);
  assert.deepEqual(loadBookmarks(raw), [{ url: 'https://example.com', slug: 'mona-7fk2' }]);
});

test('formats a bookmark with the exact visible separator', () => {
  assert.equal(formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }), 'https://www.example.com :: mona-7fk2');
});
