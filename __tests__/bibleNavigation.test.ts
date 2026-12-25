import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    buildBibleVerseRouteParams,
    navigateToBibleReference,
    nextScrollRequestId,
} from '../utils/bibleNavigation.ts';

describe('bibleNavigation helpers', () => {
    it('generates strictly unique scrollRequestIds even within the same millisecond', () => {
        const id1 = nextScrollRequestId(1000);
        const id2 = nextScrollRequestId(1000);
        assert.notEqual(id1, id2);
        assert.equal(id1.startsWith('1000-'), true);
        assert.equal(id2.startsWith('1000-'), true);
    });

    it('normalizes book, chapter, and verse params safely', () => {
        const withVerse = buildBibleVerseRouteParams(
            { bookId: 43.9, chapter: 3.2, bookName: ' João ', verse: 16 },
            'req-1'
        );
        assert.deepEqual(withVerse, {
            bookId: 43,
            chapter: 3,
            bookName: 'João',
            highlightedVerse: 16,
            scrollRequestId: 'req-1',
        });

        const withoutVerse = buildBibleVerseRouteParams(
            { bookId: 1, chapter: 1, bookName: 'Gênesis', verse: 0 },
            'req-2'
        );
        assert.deepEqual(withoutVerse, {
            bookId: 1,
            chapter: 1,
            bookName: 'Gênesis',
            scrollRequestId: 'req-2',
        });
    });

    it('navigates via the shared router contract and returns built params', () => {
        const calls: unknown[] = [];
        const fakeRouter = {
            navigate: (href: unknown) => {
                calls.push(href);
            },
        };

        const params = navigateToBibleReference(fakeRouter, {
            bookId: 19,
            chapter: 23,
            bookName: 'Salmos',
            verse: 1,
        });

        assert.equal(calls.length, 1);
        assert.deepEqual(calls[0], {
            pathname: '/(tabs)/bible/verses',
            params,
        });
        assert.equal(params.highlightedVerse, 1);
        assert.equal(typeof params.scrollRequestId, 'string');
    });
});
