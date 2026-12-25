export interface DailyVerseRef {
    book: string;
    chapter: number;
    verse: number;
    bookId: number;
    fallbackText: string;
}

export const daylyVerse: DailyVerseRef[] = [
    {
        book: 'Romanos',
        chapter: 8,
        verse: 31,
        bookId: 45,
        fallbackText: 'Que diremos, pois, a estas coisas? Se Deus é por nós, quem será contra nós?',
    },
    {
        book: 'Filipenses',
        chapter: 4,
        verse: 13,
        bookId: 50,
        fallbackText: 'Posso todas as coisas em Cristo que me fortalece.',
    },
    {
        book: 'Salmos',
        chapter: 23,
        verse: 1,
        bookId: 19,
        fallbackText: 'O Senhor é o meu pastor, nada me faltará.',
    },
    {
        book: 'João',
        chapter: 3,
        verse: 16,
        bookId: 43,
        fallbackText:
            'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.',
    },
    {
        book: 'Provérbios',
        chapter: 3,
        verse: 5,
        bookId: 20,
        fallbackText:
            'Confia no Senhor de todo o teu coração, e não te estribes no teu próprio entendimento.',
    },
    {
        book: 'Isaías',
        chapter: 41,
        verse: 10,
        bookId: 23,
        fallbackText:
            'Não temas, porque eu sou contigo; não te assombres, porque eu sou teu Deus.',
    },
];

export function queryVerse(book: string, chapter: number, verse: number): string {
    const match = daylyVerse.find(
        (item) => item.book === book && item.chapter === chapter && item.verse === verse
    );
    return match?.fallbackText ?? '';
}
