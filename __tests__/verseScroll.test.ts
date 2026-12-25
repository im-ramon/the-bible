import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    buildVerseRanges,
    computeCenteredScrollOffset,
    findVerseMetricsInLines,
    hexToRgba,
} from '../utils/verseScroll.ts';

describe('verseScroll helpers', () => {
    it('maps rendered verse character ranges accurately for continuous and break-line modes', () => {
        const sample = [
            { verse: 1, text: 'No princípio.' },
            { verse: 2, text: 'Haja luz.' },
        ];

        const continuous = buildVerseRanges(sample, '0');
        assert.deepEqual(continuous.get(1), { start: 0, end: 15 });
        assert.deepEqual(continuous.get(2), { start: 16, end: 27 });

        const broken = buildVerseRanges(sample, '1');
        assert.deepEqual(broken.get(1), { start: 4, end: 19 });
        // 4 tabs + "1-" + "No princípio." + " " + "\n" = 21 chars before verse 2's 4 tabs
        assert.deepEqual(broken.get(2), { start: 25, end: 36 });
    });

    it('finds exact line y and height for a target verse across wrapped lines', () => {
        const lines = [
            { text: '1-No princípio. ', y: 0, height: 28 },
            { text: '2-Haja ', y: 28, height: 28 },
            { text: 'luz. ', y: 56, height: 28 },
        ];

        const metrics = findVerseMetricsInLines(lines, { start: 16, end: 27 });
        assert.deepEqual(metrics, { y: 28, height: 56 });
    });

    it('returns null when verse is already comfortably visible in the viewport', () => {
        const target = computeCenteredScrollOffset({
            verseY: 200,
            verseHeight: 56,
            viewportHeight: 600,
            contentHeight: 2000,
            currentScrollY: 0,
        });
        assert.equal(target, null);
    });

    it('centers a verse outside the visible area and clamps to [0, maxScrollY]', () => {
        const centered = computeCenteredScrollOffset({
            verseY: 1200,
            verseHeight: 40,
            viewportHeight: 600,
            contentHeight: 2500,
            currentScrollY: 0,
        });
        // absoluteTop = 1216, center = 1236, - 300 = 936
        assert.equal(centered, 936);

        const clampedBottom = computeCenteredScrollOffset({
            verseY: 2400,
            verseHeight: 40,
            viewportHeight: 600,
            contentHeight: 2500,
            currentScrollY: 0,
        });
        assert.equal(clampedBottom, 1900);
    });

    it('converts hex colors to rgba safely and clamps alpha', () => {
        assert.equal(hexToRgba('#fef08a', 0.5), 'rgba(254, 240, 138, 0.500)');
        assert.equal(hexToRgba('#854d0e', 1.5), 'rgba(133, 77, 14, 1.000)');
        assert.equal(hexToRgba('#000000', -0.2), 'rgba(0, 0, 0, 0.000)');
    });
});
