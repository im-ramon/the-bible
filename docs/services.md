# Serviços e Integrações

O aplicativo **não possui** integrações com APIs externas, backend, SDKs de analytics ou serviços em nuvem. Toda a camada de dados é local e encapsulada em um único arquivo: [`services/db.ts`](../services/db.ts).

## Serviço de Banco de Dados (`services/db.ts`)

### Dependências utilizadas

- `expo-asset` (`Asset.fromModule`) — resolve a URI do asset `assets/sqlite/ACF.sqlite`.
- `expo-file-system/legacy` (`documentDirectory`, `getInfoAsync`, `makeDirectoryAsync`, `downloadAsync`) — cria o diretório `SQLite/` e copia o arquivo do bundle para o armazenamento gravável do dispositivo.
- `expo-sqlite` (`SQLite.openDatabaseAsync`) — abre conexão assíncrona com o banco SQLite.
- `@/types/types` — interfaces de retorno (`Book`, `Chapter`, `Verse`, `SearchResult`).

### Configuração de empacotamento

- [`metro.config.js`](../metro.config.js) adiciona `'sqlite'` em `config.resolver.assetExts`.
- [`@types/declarations.d.ts`](../@types/declarations.d.ts) declara `declare module "*.sqlite";` para permitir o `import acfAsset from '../assets/sqlite/ACF.sqlite'`.
- [`app.json`](../app.json) registra os plugins `"expo-sqlite"` e `"expo-asset"`.

### Funções Exportadas

#### `openDatabase()`

```ts
export async function openDatabase(): Promise<SQLite.SQLiteDatabase>
```

1. Verifica se `${FileSystem.documentDirectory}SQLite` existe; se não, cria o diretório.
2. Verifica se `${FileSystem.documentDirectory}SQLite/ACF.sqlite` existe; se não, copia o arquivo via `FileSystem.downloadAsync(asset.uri, dbPath)`.
3. Abre e retorna `SQLite.openDatabaseAsync("ACF.sqlite")`.

**Observações técnicas**:
- Não existe cache/singleton da instância `db` retornada — cada chamada de consulta invoca `openDatabase()` novamente.
- `Asset.fromModule(acfAsset)` é chamado no nível do módulo, sem chamada prévia a `asset.downloadAsync()`.
- Usa o entrypoint legado `expo-file-system/legacy` (na versão `~19.0.14` do `expo-file-system`).

#### `getBooks()`

```ts
export async function getBooks(): Promise<{ oldTestament: Book[]; newTestament: Book[] }>
```

- Consulta SQL: `SELECT * FROM book ORDER BY id`
- Regras de negócio: separa o resultado em memória usando `testament_reference_id === 1` (Antigo Testamento) e `testament_reference_id === 2` (Novo Testamento).

#### `getChapters(bookId: number)`

```ts
export async function getChapters(bookId: number): Promise<Chapter[]>
```

- Consulta SQL: `SELECT DISTINCT chapter FROM verse WHERE book_id = ? ORDER BY chapter`
- Usa parâmetro posicional `?` (seguro contra SQL injection).
- Retorna `[]` se não houver resultados.

#### `getVerses(bookId: number, chapter: number)`

```ts
export async function getVerses(bookId: number, chapter: number): Promise<Verse[]>
```

- Consulta SQL: `SELECT * FROM verse WHERE book_id = ? AND chapter = ? ORDER BY verse`
- Usa parâmetros posicionais `?`.
- Retorna `[]` se não houver resultados.

#### `search(query: string)`

```ts
export async function search(query: string): Promise<SearchResult[]>
```

- Consulta SQL:
  ```sql
  SELECT v.text, v.chapter, v.verse, b.name as book_name, b.id as book_id
  FROM verse v
  JOIN book b ON v.book_id = b.id
  WHERE v.text LIKE ?
  ```
- Parâmetro: `` [`%${query}%`] `` (busca por substring).
- **Limitações atuais**:
  - Não possui `LIMIT`, podendo retornar milhares de linhas para termos curtos (ex.: `"de"`, `"a"`).
  - Não há índice de busca (FTS5 ou índices em `book_id`/`chapter`) no arquivo `ACF.sqlite`.
  - Sensibilidade a acentuação depende do comportamento padrão do SQLite para `LIKE` (em Unicode, `LIKE` não ignora acentos).
