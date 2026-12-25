import {
    DEFAULT_TRANSLATION,
    getTranslationInfo,
    normalizeTranslation,
    TranslationId,
} from '@/constants/preferences';
import { Book, Chapter, SearchResult, Verse } from '@/types/types';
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

export function setActiveTranslation(translation: TranslationId) {
    activeTranslation = normalizeTranslation(translation);
}

export function getActiveTranslation(): TranslationId {
    return activeTranslation;
}

function resolveTranslation(translation?: TranslationId): TranslationId {
    return translation ? normalizeTranslation(translation) : activeTranslation;
}

export async function openDatabase(translation?: TranslationId): Promise<SQLite.SQLiteDatabase> {
    const translationId = resolveTranslation(translation);
    const existing = databasePromises.get(translationId);
    if (existing) {
        return existing;
    }

    const promise = (async () => {
        const info = getTranslationInfo(translationId);
        const sqliteDir = `${FileSystem.documentDirectory}SQLite`;
        const dbPath = `${sqliteDir}/${info.dbFileName}`;

        const dirInfo = await FileSystem.getInfoAsync(sqliteDir);
        if (!dirInfo.exists) {
            await FileSystem.makeDirectoryAsync(sqliteDir, { intermediates: true });
        }

        const fileInfo = await FileSystem.getInfoAsync(dbPath);
        if (!fileInfo.exists) {
            const asset = Asset.fromModule(TRANSLATION_ASSETS[translationId]);
            if (!asset.localUri) {
                await asset.downloadAsync();
            }
            const sourceUri = asset.localUri ?? asset.uri;
            await FileSystem.downloadAsync(sourceUri, dbPath);
        }

        return SQLite.openDatabaseAsync(info.dbFileName);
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
    const db = await openDatabase(translation);
    const rows = await db.getAllAsync<Book>(
        `SELECT b.id, b.book_reference_id, b.testament_reference_id, b.name,
                COUNT(DISTINCT v.chapter) as chaptersCount
         FROM book b
         LEFT JOIN verse v ON v.book_id = b.id
         GROUP BY b.id, b.book_reference_id, b.testament_reference_id, b.name
         ORDER BY b.id`
    );

    const oldTestament = rows.filter((b) => Number(b.testament_reference_id) === 1);
    const newTestament = rows.filter((b) => Number(b.testament_reference_id) === 2);
    return { oldTestament, newTestament };
}

export async function getChapters(
    bookId: number,
    translation?: TranslationId
): Promise<Chapter[]> {
    const db = await openDatabase(translation);
    const result = await db.getAllAsync<Chapter>(
        'SELECT DISTINCT chapter FROM verse WHERE book_id = ? ORDER BY chapter',
        [Number(bookId)]
    );
    return result.length > 0 ? result : [];
}

export async function getChapterCount(
    bookId: number,
    translation?: TranslationId
): Promise<number> {
    const db = await openDatabase(translation);
    const row = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(DISTINCT chapter) as count FROM verse WHERE book_id = ?',
        [Number(bookId)]
    );
    return row?.count ?? 0;
}

export async function getVerses(
    bookId: number,
    chapter: number,
    translation?: TranslationId
): Promise<Verse[]> {
    const db = await openDatabase(translation);
    const result = await db.getAllAsync<Verse>(
        'SELECT id, book_id, chapter, verse, text FROM verse WHERE book_id = ? AND chapter = ? ORDER BY verse',
        [Number(bookId), Number(chapter)]
    );
    return result.length > 0 ? result : [];
}

export async function getVerseText(
    bookId: number,
    chapter: number,
    verse: number,
    translation?: TranslationId
): Promise<string | null> {
    const db = await openDatabase(translation);
    const row = await db.getFirstAsync<{ text: string }>(
        'SELECT text FROM verse WHERE book_id = ? AND chapter = ? AND verse = ? LIMIT 1',
        [Number(bookId), Number(chapter), Number(verse)]
    );
    return row?.text ?? null;
}

export async function search(
    query: string,
    translation?: TranslationId,
    limit = 200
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
         LIMIT ?`,
        [`%${trimmed}%`, limit]
    );
    return result.length > 0 ? result : [];
}
