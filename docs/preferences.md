# Preferências Globais e Personalização

Este documento descreve a arquitetura de gerenciamento, persistência e aplicação das preferências globais do aplicativo **the-bible**.

## Visão Geral

Todas as preferências de personalização são centralizadas no [`AppProvider`](../contexts/app.context.tsx) e persistidas localmente via [`usePersistedState`](../hooks/usePersistedState.ts) utilizando `@react-native-async-storage/async-storage`.

Constantes, opções válidas, valores padrão e funções de normalização/validação ficam isolados em [`constants/preferences.ts`](../constants/preferences.ts) (sem dependências de React Native, permitindo testes unitários diretos com `node --test`).

## Chaves Persistidas (AsyncStorage)

| Chave | Tipo | Padrão | Compatibilidade |
| --- | --- | --- | --- |
| `fontSize` | `string` (inteiro `10`–`34`) | `"18"` | Chave legada preservada |
| `hasBreakLine` | `"0" \| "1"` | `"0"` | Chave legada preservada |
| `fontFamily` | `"default" \| "serif" \| "monospace"` | `"default"` | Nova |
| `themeMode` | `"light" \| "dark"` | `"light"` | Nova |
| `translation` | `"ACF" \| "AS21" \| "NTLH"` | `"ACF"` | Nova |

Qualquer valor ausente ou inválido encontrado no armazenamento é normalizado automaticamente para o valor padrão correspondente, evitando quebras ao restaurar preferências.

## Temas (Claro / Escuro)

Centralizados em [`styles/styles.ts`](../styles/styles.ts) por meio de:

- `LIGHT_COLORS` e `DARK_COLORS` (interface `AppColors`)
- `getThemeColors(mode: ThemeMode)`

A alteração do tema em [`app/(tabs)/configuration.tsx`](../app/(tabs)/configuration.tsx) reflete imediatamente em:

- `ThemeProvider` do React Navigation, `PaperProvider` (React Native Paper), `SafeAreaView`, `StatusBar` e `NavigationBar` (Android) em [`app/_layout.tsx`](../app/_layout.tsx);
- Barra inferior de abas em [`app/(tabs)/_layout.tsx`](../app/(tabs)/_layout.tsx);
- Cabeçalhos [`TabHeader`](../components/tab_header.tsx) e [`BiblePagesHeader`](../components/bible_pages_header.tsx);
- Todas as telas (`index`, `books`, `chapters`, `verses`, `search`, `bookmarks`, `configuration`) e [`DialogSaveFavorites`](../components/dialog_save_favorites.tsx).

## Sincronização entre Configurações e Leitura

- Tanto [`app/(tabs)/configuration.tsx`](../app/(tabs)/configuration.tsx) quanto o menu rápido em [`components/tab_header.tsx`](../components/tab_header.tsx) consomem e alteram **a mesma instância de estado** em `useAppContext()`.
- Alterações de **tamanho da fonte**, **tipo de fonte** e **quebra de linha** feitas em qualquer uma das duas telas sincronizam imediatamente com a outra e com [`VersesScreen`](../app/(tabs)/bible/verses.tsx).
- A tela de configurações também exibe uma **prévia dinâmica** (João 3:16–17) aplicando tema, família, tamanho e quebra de linha em tempo real.

## Seleção de Traduções Bíblicas (SQLite)

Os bancos de dados ficam em `assets/sqlite/`:

| ID | Nome | Arquivo | Versículos |
| --- | --- | --- | --- |
| `ACF` | Almeida Corrigida e Fiel | `assets/sqlite/ACF.sqlite` | 31.102 |
| `AS21` | Almeida Século 21 | `assets/sqlite/AS21.sqlite` | 31.104 |
| `NTLH` | Nova Tradução na Linguagem de Hoje | `assets/sqlite/NTLH.sqlite` | 31.103 |

O serviço [`services/db.ts`](../services/db.ts) gerencia um cache de conexões SQLite por `TranslationId` (`Map<TranslationId, Promise<SQLite.SQLiteDatabase>>`), copiando o asset sob demanda para `${FileSystem.documentDirectory}SQLite/<arquivo>.sqlite` na primeira vez que cada tradução é aberta.

Ao trocar a tradução:

- O `AppContext` atualiza a tradução ativa via `setActiveTranslation(translation)`;
- As telas `Books`, `Chapters`, `Verses`, `Search` e `Index` reconsultam o SQLite automaticamente mantendo o `bookId`, `chapter` e `highlightedVerse` atuais.
