# Relatório de Auditoria e Otimização de Performance

Este documento registra os gargalos encontrados na auditoria completa do aplicativo **the-bible**, as medições reais obtidas antes e depois das otimizações e as recomendações futuras.

## Resumo dos Problemas Identificados e Prioridades

| Prioridade | Gargalo | Causa Raiz | Solução Aplicada |
| --- | --- | --- | --- |
| **Crítico** | **~4,73 MB de JS/JSON no bundle e memória inicial** | [`assets/db/daylyVerse.ts`](../assets/db/daylyVerse.ts) importava `assets/db/ACF.ts` (4.726.316 bytes) e `jsonpath` apenas para exibir 1 versículo aleatório | Removidos os imports de `ACF.ts` e `jsonpath`; mantido fallback estático minúsculo para os 6 versículos do dia |
| **Alto** | **Full Table Scans no SQLite (`ACF`, `AS21`, `NTLH`)** | Tabelas `verse` (~31.102 linhas) e `book` sem índices em `ACF.sqlite`, `AS21.sqlite` e `NTLH.sqlite` | Criação automática e idempotente de `idx_verse_book_chapter_verse` e `idx_book_id` na cópia gravável ao abrir cada banco (`CREATE INDEX IF NOT EXISTS`) |
| **Alto** | **Busca sem debounce, sem paginação e sem descarte de respostas obsoletas** | `SearchScreen` carregava até 200 resultados de uma vez sem debounce nem controle de concorrência | Implementado debounce de **300ms**, cancelamento por `searchIdRef`, paginação incremental (`LIMIT 50 OFFSET ?` + `onEndReached`) e `React.memo` |
| **Médio** | **Reconsultas repetidas ao navegar entre capítulos e livros** | `services/db.ts` não mantinha cache em memória para leituras recentes | Adicionado [`LruCache`](../utils/lruCache.ts) com limites rígidos (`books: 3`, `chapters: 64`, `chapterCount: 200`, `verses: 30`, `verseText: 30`) e pré-carregamento silencioso dos capítulos vizinhos |
| **Médio** | **Re-renderizações desnecessárias na leitura e em listas** | `VersesScreen` re-renderizava todos os versículos ao abrir/fechar o modal; `Bookmarks` usava `ScrollView` + `.map()`; `BooksScreen` tinha `getItemLayout` impreciso | Memoizado `VersesContent`, virtualizado `Bookmarks` com `FlatList` + `BookmarkRow` memoizado, e otimizados `BooksScreen` e `SearchScreen` |
| **Baixo** | **Risco de `setState` após desmontagem em `usePersistedState`** | `useEffect` assíncrono em [`hooks/usePersistedState.ts`](../hooks/usePersistedState.ts) sem flag `isMounted` | Adicionado guard de ciclo de vida (`isMounted = true/false`) |

---

## Medições de Performance (SQLite — `EXPLAIN QUERY PLAN` e Tempo Médio)

> [!NOTE]
> As medições abaixo foram executadas em **Python 3 / SQLite** diretamente sobre cópias em memória dos bancos reais `assets/sqlite/*.sqlite` (20 iterações antes e 50 iterações depois). Os tempos em dispositivos Android/iOS variam conforme I/O e CPU, mas os planos de execução (`EXPLAIN QUERY PLAN`) são equivalentes. Métricas de FPS e RAM nativa do Hermes não puderam ser medidas diretamente neste ambiente sem emulador/dispositivo conectado.

### ACF.sqlite (4.579.328 bytes)

| Consulta | Antes (sem índices) | Depois (com índices) | Ganho | Plano Após Otimização |
| --- | --- | --- | --- | --- |
| `getBooks` | `18,22 ms` | `9,49 ms` | **1,9×** | `COVERING INDEX idx_verse_book_chapter_verse` |
| `getChapters(19)` (Salmos) | `3,74 ms` | `0,128 ms` | **29×** | `COVERING INDEX idx_verse_book_chapter_verse` |
| `getChapterCount(19)` | `3,28 ms` | `0,067 ms` | **49×** | `COVERING INDEX idx_verse_book_chapter_verse` |
| `getVerses(19, 119)` (176 v.) | `3,46 ms` | `0,138 ms` | **25×** | `INDEX idx_verse_book_chapter_verse` |
| `getVerseText(43, 3, 16)` | `2,56 ms` | `0,003 ms` | **853×** | `INDEX idx_verse_book_chapter_verse` |
| `search('amor', 200)` | `14,36 ms` | `10,72 ms` | **1,3×** | `SCAN v` + `SEARCH b USING INDEX idx_book_id` |
| `search('Deus', 200)` | `10,27 ms` | `7,79 ms` | **1,3×** | `SCAN v` + `SEARCH b USING INDEX idx_book_id` |

### AS21.sqlite (4.427.776 bytes)

| Consulta | Antes | Depois | Ganho |
| --- | --- | --- | --- |
| `getBooks` | `10,78 ms` | `2,53 ms` | **4,3×** |
| `getChapters(19)` | `3,30 ms` | `0,206 ms` | **16×** |
| `getChapterCount(19)` | `3,20 ms` | `0,066 ms` | **48×** |
| `getVerses(19, 119)` | `3,42 ms` | `0,133 ms` | **26×** |
| `getVerseText(43, 3, 16)` | `2,58 ms` | `0,002 ms` | **1.290×** |
| `search('amor', 200)` | `13,02 ms` | `10,49 ms` | **1,2×** |
| `search('Deus', 200)` | `10,27 ms` | `7,30 ms` | **1,4×** |

### NTLH.sqlite (5.365.760 bytes)

| Consulta | Antes | Depois | Ganho |
| --- | --- | --- | --- |
| `getBooks` | `11,56 ms` | `2,48 ms` | **4,7×** |
| `getChapters(19)` | `4,06 ms` | `0,125 ms` | **32×** |
| `getChapterCount(19)` | `4,00 ms` | `0,072 ms` | **56×** |
| `getVerses(19, 119)` | `3,96 ms` | `0,132 ms` | **30×** |
| `getVerseText(43, 3, 16)` | `3,08 ms` | `0,002 ms` | **1.540×** |
| `search('amor', 200)` | `15,19 ms` | `12,32 ms` | **1,2×** |
| `search('Deus', 200)` | `11,41 ms` | `8,31 ms` | **1,4×** |

- **Custo único de criação dos índices na 1ª abertura**: `6,60 ms` (ACF), `5,76 ms` (AS21) e `5,96 ms` (NTLH).
- **Integridade**: os arquivos originais em `assets/sqlite/*.sqlite` **não foram alterados**.

---

## Arquivos Criados / Modificados

- [`utils/lruCache.ts`](../utils/lruCache.ts) — cache LRU genérico e limitado.
- [`services/db.ts`](../services/db.ts) — índices automáticos, LRU cache, `prefetchChapter` e busca paginada (`LIMIT ? OFFSET ?`).
- [`assets/db/daylyVerse.ts`](../assets/db/daylyVerse.ts) — remoção dos imports de `assets/db/ACF.ts` (~4,73 MB) e `jsonpath`.
- [`hooks/usePersistedState.ts`](../hooks/usePersistedState.ts) — guard `isMounted` no `useEffect`.
- [`app/(tabs)/bible/search.tsx`](../app/(tabs)/bible/search.tsx) — debounce 300ms, cancelamento de buscas obsoletas, paginação incremental e `SearchResultRow` memoizado.
- [`app/(tabs)/bible/verses.tsx`](../app/(tabs)/bible/verses.tsx) — `VersesContent` memoizado, prefetch dos capítulos vizinhos e cleanup do timer de scroll.
- [`app/(tabs)/bookmarks.tsx`](../app/(tabs)/bookmarks.tsx) — substituição de `ScrollView` + `.map()` por `FlatList` virtualizado com `BookmarkRow` memoizado.
- [`app/(tabs)/bible/books.tsx`](../app/(tabs)/bible/books.tsx) — remoção de `getItemLayout` incorreto e memoização dos callbacks da `SectionList`.
- [`__tests__/lruCache.test.ts`](../__tests__/lruCache.test.ts) — testes unitários do `LruCache`.

---

## Melhorias Pendentes e Recomendações Futuras

1. **FTS5 (Full-Text Search) para busca textual**: a busca por substring `LIKE '%termo%'` ainda realiza varredura em `verse.text` (~7–12 ms em desktop). Caso futuramente se deseje busca insensível a acentos e sub-milissegundo, criar uma tabela virtual `FTS5` com `unicode61 remove_diacritics 2` na primeira abertura (ou em build-time).
2. **Remoção de dependências/arquivos legados**: `assets/db/ACF.ts` (4,73 MB) e os pacotes `jsonpath` / `@types/jsonpath` não são mais referenciados em tempo de execução e podem ser removidos quando autorizado pelo usuário.
3. **Medição em dispositivo real**: usar React DevTools Profiler e Flipper/Perf Monitor em build de produção (`release`) para validar FPS, tempo de inicialização fria (TTI) e uso de memória do Hermes.

---

## Correção Crítica — Regressão `ExponentFileSystem.downloadAsync` com URI `file://`

### Causa Raiz
Em [`services/db.ts`](../services/db.ts), após `await asset.downloadAsync()`, a propriedade `asset.localUri` contém uma URI **local** (`file://...`). O código anterior passava `asset.localUri ?? asset.uri` diretamente para `FileSystem.downloadAsync(sourceUri, dbPath)`. No Android, `ExponentFileSystem.downloadAsync` aceita apenas esquemas `http://` ou `https://` e rejeita `file://` com `java.lang.IllegalArgumentException: Expected URL scheme 'http' or 'https' but was 'file'`.

### Solução Implementada
- Criado o helper puro [`utils/dbUri.ts`](../utils/dbUri.ts) (`getAssetTransferPlan`) para distinguir explicitamente:
  - URIs locais (`file://`, `content://`, `asset://`) → `FileSystem.copyAsync({ from: sourceUri, to: dbPath })`
  - URIs remotas (`http://`, `https://`) → `FileSystem.downloadAsync(sourceUri, dbPath)`
- Adicionada validação de `FileSystem.documentDirectory`, detecção de arquivo SQLite vazio/parcial (`size === 0`) e limpeza automática em caso de falha na cópia/download para permitir nova tentativa em segurança.
- Todas as otimizações de índices SQLite, cache LRU, debounce e paginação de busca foram preservadas.
- Adicionados testes unitários em [`__tests__/dbUri.test.ts`](../__tests__/dbUri.test.ts).
