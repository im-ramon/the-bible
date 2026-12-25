# Funcionalidades do Aplicativo

Este documento descreve todas as funcionalidades efetivamente implementadas e comprovadas pelo código-fonte atual.

## Resumo de Funcionalidades

| Funcionalidade | Tela / Arquivo | Status | Origem dos Dados |
| --- | --- | --- | --- |
| Listagem de livros por Testamento | [`BooksScreen.tsx`](../app/screens/BooksScreen.tsx) | Operacional | `getBooks()` (`book`) |
| Grade de capítulos do livro selecionado | [`ChaptersScreen.tsx`](../app/screens/ChaptersScreen.tsx) | Operacional | `getChapters(bookId)` (`verse`) |
| Leitura contínua de versículos do capítulo | [`VersesScreen.tsx`](../app/screens/VersesScreen.tsx) | Operacional (com placeholders) | `getVerses(bookId, chapter)` (`verse`) |
| Interação ao tocar em um versículo | [`VersesScreen.tsx`](../app/screens/VersesScreen.tsx) | Protótipo (`alert()`) | Estado em memória |
| Busca textual na Bíblia | [`SearchScreen.tsx`](../app/screens/SearchScreen.tsx) | Operacional (navegação pendente/quebrada) | `search(query)` (`verse JOIN book`) |
| Alternância entre abas Bíblia e Busca | [`(tabs)/_layout.tsx`](../app/(tabs)/_layout.tsx) | Operacional | Expo Router Tabs |
| Carregamento de fonte Inter e Splash Screen | [`app/_layout.tsx`](../app/_layout.tsx) | Operacional | `@expo-google-fonts/inter` + `expo-splash-screen` |
| Detecção automática de tema claro/escuro | [`app/_layout.tsx`](../app/_layout.tsx) + [`constants/themes.ts`](../constants/themes.ts) | Configurado (não aplicado às telas) | `useColorScheme()` |

## Fluxos Detalhados

### 1. Listagem de Livros (`BooksScreen`)

- Ao montar o componente, chama `getBooks()` de [`services/db.ts`](../services/db.ts).
- Agrupa os **66 livros** em duas seções dentro de uma `SectionList`:
  - **Antigo Testamento** (39 livros, `testament_reference_id === 1`).
  - **Novo Testamento** (27 livros, `testament_reference_id === 2`).
- Exibe cada livro como um `TouchableOpacity` com nome do livro.
- Ao tocar em um livro, executa:
  ```ts
  navigation.navigate('Chapters', { bookId: book.id, bookName: book.name });
  ```

### 2. Seleção de Capítulos (`ChaptersScreen`)

- Recebe `{ bookId, bookName }` via `useRoute().params`.
- O título do header do stack é definido dinamicamente como `route.params.bookName` em [`app/(tabs)/index.tsx`](../app/(tabs)/index.tsx).
- Busca os capítulos distintos via `getChapters(bookId)`.
- Renderiza uma grade fixa de **5 colunas** (`numColumns={5}`) com `FlatList`.
- Cada item possui `aspectRatio: 1`, borda cinza e número do capítulo centralizado.
- Ao tocar em um capítulo, navega para `Verses` passando `{ bookId, chapter, bookName }`.

### 3. Leitura de Versículos (`VersesScreen`)

- Recebe `{ bookId, chapter }` via `useRoute().params` (o `bookName` também é enviado para o título do header `${route.params.bookName} ${route.params.chapter}`).
- Busca os versículos via `getVerses(bookId, chapter)` ordenados por `verse`.
- Renderiza os versículos em fluxo contínuo justificado dentro de um `ScrollView`, com número do versículo em negrito e tamanho menor (`fontSize: 12`).
- **Comportamento temporário identificado no código**:
  - Dois botões Tamagui com texto `"Lorem ipsum"` são exibidos no topo da tela.
  - Ao tocar em qualquer versículo, é disparado `alert(\`Clicou no versículo ${v.verse}!\`)`.

### 4. Busca Textual (`SearchScreen`)

- Exibida na aba **Busca** (`app/(tabs)/explore.tsx`).
- Contém um `TextInput` com placeholder `"Buscar na Bíblia..."`.
- A busca é disparada exclusivamente ao submeter o teclado (`onSubmitEditing={handleSearch}`), **não** em tempo real.
- Se `query.trim() === ''`, limpa a lista de resultados sem consultar o banco.
- Caso contrário, executa `search(query)`, que realiza um `LIKE '%query%'` em `verse.text` juntando com `book.name`.
- Exibe cada resultado no formato **`NomeDoLivro Capítulo:Versículo`** `– texto do versículo`.
- Ao tocar em um resultado, chama:
  ```ts
  navigation.navigate('Verses', {
      bookId: item.book_id,
      chapter: item.chapter,
      bookName: item.book_name,
  });
  ```
  > [!WARNING]
  > Como `SearchScreen` está fora do `BibleStack` (definido apenas em `app/(tabs)/index.tsx`), a rota `'Verses'` não pertence ao navegador da aba `explore`. Ver detalhes em [`docs/navigation.md`](./navigation.md) e [`docs/technical-debt.md`](./technical-debt.md).

## Funcionalidades Não Implementadas

Para evitar suposições incorretas, registra-se que o projeto **ainda não possui**:

- Favoritos, marcadores (bookmarks), destaques (highlights) ou anotações.
- Histórico de leitura ou persistência do último capítulo lido.
- Navegação anterior/próximo capítulo dentro de `VersesScreen`.
- Seleção ou troca de tradução bíblica (apenas `ACF.sqlite` existe).
- Compartilhamento ou cópia de versículos.
- Ajuste de tamanho de fonte ou seletor manual de tema.
- Filtros de busca por testamento/livro ou paginação/limite nos resultados.
- Planos de leitura ou devocionais.
- Autenticação, backend ou sincronização em nuvem.
