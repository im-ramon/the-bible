# Arquitetura do Projeto

Este documento descreve a arquitetura atual do aplicativo **the-bible**, identificando camadas, módulos, fluxo de dados e decisões arquiteturais observáveis no código-fonte.

## Visão Geral

O aplicativo é construído com **React Native 0.81.4**, **Expo SDK 54 (`~54.0.7`)** e **TypeScript (`~5.9.2`)**, operando em modo **100% offline** para leitura e busca do texto bíblico em português (tradução **Almeida Corrigida e Fiel — 1994**, arquivo SQLite embarcado no bundle).

Não existem diretórios nativos (`ios/` ou `android/`) versionados no repositório — o projeto segue o fluxo gerenciado do Expo (CNG / Prebuild), com ambos os diretórios listados no [`.gitignore`](../.gitignore).

```mermaid
flowchart TD
    Entry["expo-router/entry"] --> Root["app/_layout.tsx (RootLayout)"]
    Root --> Providers["TamaguiProvider + ThemeProvider (RN) + Theme (Tamagui)"]
    Providers --> Tabs["app/(tabs)/_layout.tsx (TabLayout)"]

    Tabs --> TabBible["app/(tabs)/index.tsx (BibleStack)"]
    Tabs --> TabExplore["app/(tabs)/explore.tsx (Explore)"]

    TabBible --> Books["app/screens/BooksScreen.tsx"]
    TabBible --> Chapters["app/screens/ChaptersScreen.tsx"]
    TabBible --> Verses["app/screens/VersesScreen.tsx"]
    TabExplore --> Search["app/screens/SearchScreen.tsx"]

    Books --> DB["services/db.ts"]
    Chapters --> DB
    Verses --> DB
    Search --> DB

    DB --> SQLite["assets/sqlite/ACF.sqlite"]
    Root --> TamaguiCfg["tamagui.config.ts"]
    TamaguiCfg --> Themes["constants/themes.ts"]
    DB --> Types["types/types.ts"]
    Books --> Types
    Chapters --> Types
    Verses --> Types
    Search --> Types
```

## Camadas Identificadas

| Camada | Diretório / Arquivos | Responsabilidade |
| --- | --- | --- |
| **Configuração e Build** | `app.json`, `babel.config.js`, `metro.config.js`, `tsconfig.json`, `eslint.config.js`, `tamagui.config.ts` | Definição de plugins Expo, suporte a assets `.sqlite`, compilação Tamagui, aliases `@/*`, linting e tipagem TypeScript. |
| **Bootstrap e Providers** | `app/_layout.tsx` | Carregamento de fontes (`Inter`), controle da `SplashScreen`, configuração de temas claro/escuro e inicialização do `Stack` raiz do Expo Router. |
| **Navegação** | `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`, `app/(tabs)/explore.tsx` | Estrutura híbrida: **Expo Router** gerencia o layout raiz e as abas inferiores; **React Navigation Native Stack** gerencia o fluxo interno da aba Bíblia (`Books` → `Chapters` → `Verses`). |
| **Telas (UI)** | `app/screens/*.tsx` | Implementação visual e estado local de listagem de livros, seleção de capítulos, leitura de versículos e busca textual. |
| **Serviço de Dados** | `services/db.ts` | Provisionamento do banco SQLite em tempo de execução e consultas de leitura (`getBooks`, `getChapters`, `getVerses`, `search`). |
| **Modelos e Tipos** | `types/types.ts`, `@types/declarations.d.ts` | Interfaces TypeScript das entidades bíblicas e declaração de módulo para importação de arquivos `*.sqlite`. |
| **Tema e Design System** | `constants/themes.ts`, `tamagui.config.ts`, `.tamagui/tamagui.config.json` | Paletas claro/escuro, sombras e subtemas (`accent`, `warning`, `error`, `success`) construídos com `@tamagui/theme-builder`. |
| **Recursos Estáticos** | `assets/sqlite/ACF.sqlite`, `assets/images/*.png` | Banco de dados bíblico (~4,37 MB) e ícones/imagens do app (parte deles oriundos do template inicial do Expo). |

## Gerenciamento de Estado

Atualmente **não há** gerenciador de estado global (como Zustand, Redux ou Context API própria), nem hooks personalizados ou persistência de preferências do usuário.

Todo o estado da aplicação é local por tela via `useState` e carregado de forma assíncrona via `useEffect`:

- `BooksScreen`: mantém `sections` (`Antigo Testamento` / `Novo Testamento`).
- `ChaptersScreen`: mantém `chapters` filtrados por `bookId`.
- `VersesScreen`: mantém `verses` filtrados por `bookId` e `chapter`.
- `SearchScreen`: mantém `query` (texto digitado) e `results` (lista retornada pela consulta SQL `LIKE`).

## Fluxo de Dados

```mermaid
sequenceDiagram
    participant U as Usuário
    participant S as Tela (app/screens/*)
    participant DB as services/db.ts
    participant FS as expo-file-system/legacy
    participant SQL as expo-sqlite (ACF.sqlite)

    U->>S: Abre tela ou executa busca
    S->>DB: Chama getBooks / getChapters / getVerses / search
    DB->>FS: Verifica diretório SQLite/ e arquivo ACF.sqlite
    alt Arquivo ainda não copiado para documentDirectory
        FS-->>DB: Não existe
        DB->>FS: makeDirectoryAsync + downloadAsync(asset.uri, dbPath)
    end
    DB->>SQL: SQLite.openDatabaseAsync("ACF.sqlite")
    DB->>SQL: db.getAllAsync(...)
    SQL-->>DB: Linhas tipadas
    DB-->>S: Array de Book / Chapter / Verse / SearchResult
    S-->>U: Renderiza lista ou texto na UI
```

## Decisões Arquiteturais Identificáveis

1. **Banco SQLite embarcado e offline-first**: O arquivo `assets/sqlite/ACF.sqlite` é empacotado no bundle via `metro.config.js` (`assetExts.push('sqlite')`) e copiado para `FileSystem.documentDirectory/SQLite/ACF.sqlite` na primeira execução.
2. **Adoção parcial do Tamagui**: O `TamaguiProvider`, o plugin Babel e os temas em `constants/themes.ts` estão configurados, mas apenas `VersesScreen.tsx` importa um componente do Tamagui (`Button`). As demais telas usam `StyleSheet.create` nativo.
3. **New Architecture e experimentos do Expo habilitados**: `app.json` ativa `newArchEnabled: true`, `experiments.typedRoutes: true` e `experiments.reactCompiler: true`.
4. **Roteamento híbrido**: Combina `expo-router` (`app/_layout.tsx` e `app/(tabs)/_layout.tsx`) com `createNativeStackNavigator` (`app/(tabs)/index.tsx`).

> [!NOTE]
> Os detalhes sobre riscos dessa arquitetura híbrida, tipagem de navegação e uso inconsistente de temas estão documentados em [`docs/technical-debt.md`](./technical-debt.md).

## Pontos de Extensão para Futuras Funcionalidades

- **Camada de navegação**: Unificar rotas sob Expo Router ou tipar explicitamente `RootStackParamList` e compartilhar um stack entre abas.
- **Camada de dados (`services/`)**: Separar a inicialização/singleton do banco de dados de leitura (`ACF.sqlite`) de um eventual banco de dados do usuário (favoritos, marcações, anotações, histórico de leitura).
- **Camada de tema e componentes (`components/`)**: Criar componentes reutilizáveis estilizados com tokens Tamagui para garantir suporte consistente a modo claro/escuro.
- **Internacionalização e múltiplas traduções**: O banco `ACF.sqlite` já possui tabela `metadata` (`name`, `language_id`, `book_name_language`), permitindo no futuro parametrizar o nome do arquivo `.sqlite` em `services/db.ts`.
