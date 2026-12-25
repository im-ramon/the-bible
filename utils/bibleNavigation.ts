export interface BibleReference {
    bookId: number;
    chapter: number;
    bookName?: string;
    verse?: number;
}

export interface BibleRouteParams {
    bookId: number;
    chapter: number;
    bookName: string;
    highlightedVerse?: number;
    scrollRequestId: string;
    [key: string]: string | number | undefined;
}

export interface BibleRouterLike {
    navigate: (href: {
        pathname: '/(tabs)/bible/verses';
        params: BibleRouteParams;
    }) => void;
}

let requestSequence = 0;

export function nextScrollRequestId(timestamp = Date.now()): string {
    requestSequence += 1;
    return `${timestamp}-${requestSequence}`;
}

export function normalizePositiveInt(value: number | string | undefined): number | undefined {
    if (value === undefined) {
        return undefined;
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 1) {
        return undefined;
    }
    return Math.floor(parsed);
}

/**
 * Builds normalized route params for `/(tabs)/bible/verses`.
 * Always assigns a unique `scrollRequestId` so even repeated taps on the same
 * reference or same open chapter trigger auto-scroll and highlight reliably.
 */
export function buildBibleVerseRouteParams(
    reference: BibleReference,
    requestId?: string
): BibleRouteParams {
    const bookId = normalizePositiveInt(reference.bookId) ?? 1;
    const chapter = normalizePositiveInt(reference.chapter) ?? 1;
    const highlightedVerse = normalizePositiveInt(reference.verse);

    const params: BibleRouteParams = {
        bookId,
        chapter,
        bookName: reference.bookName?.trim() ?? '',
        scrollRequestId: requestId ?? nextScrollRequestId(),
    };

    if (highlightedVerse !== undefined) {
        params.highlightedVerse = highlightedVerse;
    }

    return params;
}

/**
 * Centralized navigation helper used by every screen/component in the app
 * to open a specific Bible book, chapter, and optional target verse.
 */
export function navigateToBibleReference(
    router: BibleRouterLike,
    reference: BibleReference
): BibleRouteParams {
    const params = buildBibleVerseRouteParams(reference);
    router.navigate({
        pathname: '/(tabs)/bible/verses',
        params,
    });
    return params;
}
