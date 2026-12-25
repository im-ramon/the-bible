export interface LayoutLine {
    text: string;
    y: number;
    height: number;
}

export interface VerseMetrics {
    y: number;
    height: number;
}

export interface CenteredScrollInput {
    verseY: number;
    verseHeight: number;
    viewportHeight: number;
    contentHeight: number;
    currentScrollY: number;
    topPadding?: number;
    topSafeMargin?: number;
    bottomSafeMargin?: number;
}

/**
 * Builds the exact rendered segment lengths for a list of verses so we can map
 * React Native's `onTextLayout` line array back to a specific verse without guesswork.
 */
export function buildVerseRanges(
    verses: { verse: number; text: string }[],
    hasBreakLine: '0' | '1'
): Map<number, { start: number; end: number }> {
    const ranges = new Map<number, { start: number; end: number }>();
    let cursor = 0;

    for (const v of verses) {
        const prefix = hasBreakLine === '1' ? '\t\t\t\t' : '';
        const numberPart = `${v.verse}-`;
        const suffix = hasBreakLine === '1' ? '\n' : '';
        const segment = `${prefix}${numberPart}${v.text} ${suffix}`;
        const start = cursor + prefix.length;
        const end = start + numberPart.length + v.text.length;
        ranges.set(v.verse, { start, end });
        cursor += segment.length;
    }

    return ranges;
}

/**
 * Finds the exact vertical position (`y`) and total height of a target verse
 * inside `onTextLayout` lines using its character offset range.
 */
export function findVerseMetricsInLines(
    lines: LayoutLine[],
    range: { start: number; end: number }
): VerseMetrics | null {
    if (lines.length === 0) {
        return null;
    }

    let cursor = 0;
    let firstY: number | null = null;
    let lastBottom: number | null = null;

    for (const line of lines) {
        const lineStart = cursor;
        const lineEnd = cursor + line.text.length;

        const overlaps = lineEnd > range.start && lineStart < range.end;
        if (overlaps) {
            if (firstY === null) {
                firstY = line.y;
            }
            lastBottom = line.y + line.height;
        }

        // If we already passed the verse range, stop early.
        if (lineStart >= range.end && firstY !== null) {
            break;
        }

        cursor = lineEnd;
    }

    if (firstY === null || lastBottom === null) {
        return null;
    }

    return {
        y: firstY,
        height: Math.max(0, lastBottom - firstY),
    };
}

/**
 * Computes a comfortable centered scroll offset for a target verse, returning `null`
 * if the verse is already sufficiently visible inside the safe area of the viewport.
 */
export function computeCenteredScrollOffset({
    verseY,
    verseHeight,
    viewportHeight,
    contentHeight,
    currentScrollY,
    topPadding = 16,
    topSafeMargin = 48,
    bottomSafeMargin = 96,
}: CenteredScrollInput): number | null {
    if (viewportHeight <= 0) {
        return null;
    }

    const absoluteTop = topPadding + verseY;
    const absoluteBottom = absoluteTop + verseHeight;

    const safeTop = currentScrollY + topSafeMargin;
    const safeBottom = currentScrollY + viewportHeight - bottomSafeMargin;

    if (absoluteTop >= safeTop && absoluteBottom <= safeBottom) {
        // Already comfortably visible; avoid unnecessary jumping.
        return null;
    }

    const maxScrollY = Math.max(0, contentHeight - viewportHeight);
    const idealCenterY = absoluteTop + verseHeight / 2 - viewportHeight / 2;
    return Math.min(maxScrollY, Math.max(0, Math.round(idealCenterY)));
}

/**
 * Converts a hex color (`#RRGGBB`) to an `rgba(...)` string with clamped alpha [0, 1].
 */
export function hexToRgba(hex: string, alpha: number): string {
    const clean = hex.replace('#', '').trim();
    const clampedAlpha = Math.min(1, Math.max(0, alpha));

    if (clean.length !== 6) {
        return hex;
    }

    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);

    if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
        return hex;
    }

    return `rgba(${r}, ${g}, ${b}, ${clampedAlpha.toFixed(3)})`;
}
