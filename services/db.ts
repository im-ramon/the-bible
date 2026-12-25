import {
    DEFAULT_TRANSLATION,
    getTranslationInfo,
    normalizeTranslation,
    TranslationId,
} from '@/constants/preferences';
import { Book, Chapter, SearchResult, Verse } from '@/types/types';
import { getAssetTransferPlan } from '@/utils/dbUri';
import { LruCache } from '@/utils/lruCache';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import * as SQLite from 'expo-sqlite';

import acfAsset from '@/assets/sqlite/ACF.sqlite';
import as21Asset from '@/assets/sqlite/AS21.sqlite';
import ntlhAsset from '@/assets/sqlite/NTLH.sqlite';

const TRANSLATION_ASSETS: Record<TranslationId, number> = {
    ACF: acfAsset,
    AS21: as21Asset,
    NTLH: ntlhAsset,
};

let activeTranslation: TranslationId = DEFAULT_TRANSLATION;
const databasePromises = new Map<TranslationId, Promise<SQLite.SQLiteDatabase>>();

// Bounded in-memory caches to keep navigation instant without unbounded RAM growth.
const booksCache = new LruCache<TranslationId, { oldTestament: Book[]; newTestament: Book[] }>(3);
const chaptersCache = new LruCache<string, Chapter[]>(64);
const chapterCountCache = new LruCache<string, number>(200);
const versesCache = new LruCache<string, Verse[]>(30);
const verseTextCache = new LruCache<string, string>(30);

export const SEARCH_PAGE_SIZE = 50;

export function setActiveTranslation(translation: TranslationId) {
    activeTranslation = normalizeTranslation(translation);
}

export function getActiveTranslation(): TranslationId {
    return activeTranslation;
}

export function clearDatabaseCaches(): void {
    booksCache.clear();
    chaptersCache.clear();
    chapterCountCache.clear();
    versesCache.clear();
    verseTextCache.clear();
}

function resolveTranslation(translation?: TranslationId): TranslationId {
    return translation ? normalizeTranslation(translation) : activeTranslation;
}

async function ensureIndexes(db: SQLite.SQLiteDatabase): Promise<void> {
    try {
        await db.execAsync(`
            CREATE INDEX IF NOT EXISTS idx_verse_book_chapter_verse ON verse (book_id, chapter, verse);
            CREATE INDEX IF NOT EXISTS idx_book_id ON book (id);
        `);
    } catch (error) {
        // Non-fatal: queries remain functional even if index creation fails.
        console.warn('Não foi possível criar índices SQLite:', error);
    }
}

export async function openDatabase(translation?: TranslationId): Promise<SQLite.SQLiteDatabase> {
    const translationId = resolveTranslation(translation);
    const existing = databasePromises.get(translationId);
    if (existing) {
        return existing;
    }

    const promise = (async () => {
        const info = getTranslationInfo(translationId);
        if (!FileSystem.documentDirectory) {
            throw new Error('Diretório de documentos indisponível para abrir o banco SQLite.');
        }

        const sqliteDir = `${FileSystem.documentDirectory}SQLite`;
        const dbPath = `${sqliteDir}/${info.dbFileName}`;

        const dirInfo = await FileSystem.getInfoAsync(sqliteDir);
        if (!dirInfo.exists) {
            await FileSystem.makeDirectoryAsync(sqliteDir, { intermediates: true });
        }

        const fileInfo = await FileSystem.getInfoAsync(dbPath);
        const hasValidDbFile =
            fileInfo.exists && (fileInfo.size === undefined || fileInfo.size > 0);

        if (!hasValidDbFile) {
            if (fileInfo.exists) {
                await FileSystem.deleteAsync(dbPath, { idempotent: true });
            }

            const asset = Asset.fromModule(TRANSLATION_ASSETS[translationId]);
            if (!asset.localUri) {
                await asset.downloadAsync();
            }

            const { method, sourceUri } = getAssetTransferPlan(asset.localUri, asset.uri);
            try {
                if (method === 'copy') {
                    await FileSystem.copyAsync({ from: sourceUri, to: dbPath });
                } else {
                    await FileSystem.downloadAsync(sourceUri, dbPath);
                }
            } catch (error) {
                await FileSystem.deleteAsync(dbPath, { idempotent: true }).catch(() => {});
                throw error;
            }
        }

        const db = await SQLite.openDatabaseAsync(info.dbFileName);
        await ensureIndexes(db);
        return db;
    })().catch((error) => {
        databasePromises.delete(translationId);
        throw error;
    });

    databasePromises.set(translationId, promise);
    return promise;
}

export async function getBooks(
    translation?: TranslationId
): Promise<{ oldTestament: Book[]; newTestament: Book[] }> {
    const translationId = resolveTranslation(translation);
    const cached = booksCache.get(translationId);
    if (cached) {
        return cached;
    }

    const db = await openDatabase(translationId);
    const rows = await db.getAllAsync<Book>(
        `SELECT b.id, b.book_reference_id, b.testament_reference_id, b.name,
                COUNT(DISTINCT v.chapter) as chaptersCount
         FROM book b
         LEFT JOIN verse v ON v.book_id = b.id
         GROUP BY b.id, b.book_reference_id, b.testament_reference_id, b.name
         ORDER BY b.id`
    );

    const grouped = {
        oldTestament: rows.filter((b) => Number(b.testament_reference_id) === 1),
        newTestament: rows.filter((b) => Number(b.testament_reference_id) === 2),
    };
    booksCache.set(translationId, grouped);
    return grouped;
}

export async function getChapters(
    bookId: number,
    translation?: TranslationId
): Promise<Chapter[]> {
    const translationId = resolveTranslation(translation);
    const normalizedBookId = Number(bookId);
    const cacheKey = `${translationId}:${normalizedBookId}`;
    const cached = chaptersCache.get(cacheKey);
    if (cached) {
        return cached;
    }

    const db = await openDatabase(translationId);
    const result = await db.getAllAsync<Chapter>(
        'SELECT DISTINCT chapter FROM verse WHERE book_id = ? ORDER BY chapter',
        [normalizedBookId]
    );
    const chapters = result.length > 0 ? result : [];
    chaptersCache.set(cacheKey, chapters);
    return chapters;
}

export async function getChapterCount(
    bookId: number,
    translation?: TranslationId
): Promise<number> {
    const translationId = resolveTranslation(translation);
    const normalizedBookId = Number(bookId);
    const cacheKey = `${translationId}:${normalizedBookId}`;
    const cached = chapterCountCache.get(cacheKey);
    if (cached !== undefined) {
        return cached;
    }

    const db = await openDatabase(translationId);
    const row = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(DISTINCT chapter) as count FROM verse WHERE book_id = ?',
        [normalizedBookId]
    );
    const count = row?.count ?? 0;
    chapterCountCache.set(cacheKey, count);
    return count;
}

export async function getVerses(
    bookId: number,
    chapter: number,
    translation?: TranslationId
): Promise<Verse[]> {
    const translationId = resolveTranslation(translation);
    const normalizedBookId = Number(bookId);
    const normalizedChapter = Number(chapter);
    const cacheKey = `${translationId}:${normalizedBookId}:${normalizedChapter}`;
    const cached = versesCache.get(cacheKey);
    if (cached) {
        return cached;
    }

    const db = await openDatabase(translationId);
    const result = await db.getAllAsync<Verse>(
        'SELECT id, book_id, chapter, verse, text FROM verse WHERE book_id = ? AND chapter = ? ORDER BY verse',
        [normalizedBookId, normalizedChapter]
    );
    const verses = result.length > 0 ? result : [];
    versesCache.set(cacheKey, verses);
    return verses;
}

export function prefetchChapter(
    bookId: number,
    chapter: number,
    translation?: TranslationId
): void {
    const translationId = resolveTranslation(translation);
    const normalizedBookId = Number(bookId);
    const normalizedChapter = Number(chapter);
    if (normalizedChapter < 1) {
        return;
    }
    const cacheKey = `${translationId}:${normalizedBookId}:${normalizedChapter}`;
    if (versesCache.has(cacheKey)) {
        return;
    }
    void getVerses(normalizedBookId, normalizedChapter, translationId).catch(() => {
        // Ignore prefetch failures; foreground read handles errors if needed.
    });
}

export async function getVerseText(
    bookId: number,
    chapter: number,
    verse: number,
    translation?: TranslationId
): Promise<string | null> {
    const translationId = resolveTranslation(translation);
    const normalizedBookId = Number(bookId);
    const normalizedChapter = Number(chapter);
    const normalizedVerse = Number(verse);
    const cacheKey = `${translationId}:${normalizedBookId}:${normalizedChapter}:${normalizedVerse}`;
    const cached = verseTextCache.get(cacheKey);
    if (cached !== undefined) {
        return cached;
    }

    const db = await openDatabase(translationId);
    const row = await db.getFirstAsync<{ text: string }>(
        'SELECT text FROM verse WHERE book_id = ? AND chapter = ? AND verse = ? LIMIT 1',
        [normalizedBookId, normalizedChapter, normalizedVerse]
    );
    const text = row?.text ?? null;
    if (text !== null) {
        verseTextCache.set(cacheKey, text);
    }
    return text;
}

export async function search(
    query: string,
    translation?: TranslationId,
    limit = SEARCH_PAGE_SIZE,
    offset = 0
): Promise<SearchResult[]> {
    const trimmed = query.trim();
    if (!trimmed) {
        return [];
    }
    const db = await openDatabase(translation);
    const result = await db.getAllAsync<SearchResult>(
        `SELECT v.text, v.chapter, v.verse, b.name as book_name, b.id as book_id
         FROM verse v
         JOIN book b ON v.book_id = b.id
         WHERE v.text LIKE ?
         ORDER BY b.id, v.chapter, v.verse
         LIMIT ? OFFSET ?`,
        [`%${trimmed}%`, limit, offset]
    );
    return result.length > 0 ? result : [];
}
