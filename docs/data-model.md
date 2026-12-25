# Modelo de Dados e Origem dos Dados Bíblicos

Os dados bíblicos do aplicativo são armazenados localmente no arquivo [`assets/sqlite/ACF.sqlite`](../assets/sqlite/ACF.sqlite) (**4.579.328 bytes / ~4,37 MB**).

## Origem e Metadados

Valores reais da tabela `metadata` em `assets/sqlite/ACF.sqlite`:

| Chave (`key`) | Valor (`value`) |
| --- | --- |
| `version` | `1` |
| `name` | `ACF` |
| `copyright` | `Almeida Corrigida e Fiel - 1994` |
| `permissions` | `SBTB` |
| `language_id` | `89` |
| `book_name_language` | `pt-BR` |

## Estatísticas do Banco

| Métrica | Valor |
| --- | --- |
| Total de livros (`book`) | **66** (39 no Antigo Testamento: IDs `1–39`; 27 no Novo Testamento: IDs `40–66`) |
| Total de testamentos (`testament`) | **2** (`1: Antigo Testamento`, `2: Novo Testamento`) |
| Total de capítulos distintos (`verse`) | **1.189** |
| Total de versículos (`verse`) | **31.102** |
| Índices explicitamente criados | **0** (`sqlite_master` sem índices) |

## Diagrama Entidade-Relacionamento

```mermaid
erDiagram
    testament ||--o{ book : "testament_reference_id (lógico)"
    book ||--o{ verse : "book_id (lógico)"

    testament {
        INTEGER id
        TEXT name
    }

    book {
        INTEGER id
        INTEGER book_reference_id
        INTEGER testament_reference_id
        TEXT name
    }

    verse {
        INTEGER id
        INTEGER book_id
        INTEGER chapter
        INTEGER verse
        TEXT text
    }

    metadata {
        TEXT key
        TEXT value
    }
```

> [!NOTE]
> Os relacionamentos acima são **lógicos** (utilizados nas consultas SQL e filtros em código). As instruções `CREATE TABLE` dentro de `ACF.sqlite` não declaram `PRIMARY KEY`, `FOREIGN KEY` nem `INDEX` explícitos.

## Schema SQL Real

```sql
CREATE TABLE "book" (
    "id" INTEGER,
    "book_reference_id" INTEGER,
    "testament_reference_id" INTEGER,
    "name" TEXT
);

CREATE TABLE "metadata" (
    "key" TEXT,
    "value" TEXT
);

CREATE TABLE "testament" (
    "id" INTEGER,
    "name" TEXT
);

CREATE TABLE "verse" (
    "id" INTEGER,
    "book_id" INTEGER,
    "chapter" INTEGER,
    "verse" INTEGER,
    "text" TEXT
);
```

### Exemplos de Registros

- **`book`**: `(1, 1, 1, 'Gênesis')`, `(2, 2, 1, 'Êxodo')`, `(66, 66, 2, 'Apocalipse')`
- **`testament`**: `(1, 'Antigo Testamento')`, `(2, 'Novo Testamento')`
- **`verse`**: `(1, 1, 1, 1, 'NO princípio criou Deus os céus e a terra.')`

## Tipagens TypeScript ([`types/types.ts`](../types/types.ts))

```ts
export interface Book {
  id: number;
  name: string;
  testament_reference_id: number;
}

export interface Chapter {
  chapter: number;
}

export interface Verse {
  id: number;
  book_id: number;
  chapter: number;
  verse: number;
  text: string;
}

export interface SearchResult {
  book_id: number;
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
}
```

### Divergências entre Schema e Tipagens

- A interface `Book` omite a coluna `book_reference_id` existente na tabela `book`.
- Não existem interfaces TypeScript para as tabelas `testament` e `metadata` (atualmente não consultadas pelo app).

## Persistência de Dados do Usuário

Atualmente **não existe** persistência de dados do usuário (nem AsyncStorage, nem MMKV, nem tabelas extras no SQLite). O banco `ACF.sqlite` é tratado apenas como fonte somente leitura.
