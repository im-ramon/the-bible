# AGENTS.md

Este arquivo orienta agentes de inteligência artificial que trabalhem no repositório **the-bible**. Leia-o antes de propor ou aplicar alterações.

## Contexto e Propósito

- **Projeto**: `the-bible` — aplicativo pessoal da Bíblia Sagrada em português (**Almeida Corrigida e Fiel — 1994 / SBTB**).
- **Modo de operação**: **100% offline**, com banco SQLite embarcado em `assets/sqlite/ACF.sqlite` (~4,37 MB, 66 livros, 1.189 capítulos, 31.102 versículos).
- **Idioma da interface e documentação**: Português do Brasil (`pt-BR`).
- **Estado atual**: Projeto funcional inicial, com documentação em `docs/`. Consulte [`docs/technical-debt.md`](./docs/technical-debt.md) para problemas já conhecidos antes de mexer no código.

## Stack Tecnológica

- **Expo SDK `~54.0.7`** (New Architecture habilitada, `typedRoutes: true`, `reactCompiler: true`)
- **React Native `0.81.4`** + **React `19.1.0`**
- **TypeScript `~5.9.2`** (`strict: true`, alias `@/*` -> `./*`)
- **Navegação**: `expo-router ~6.0.6` (root stack e abas) + `@react-navigation/native-stack ^7.3.26` (stack da aba Bíblia em `app/(tabs)/bible/_layout.tsx`)
- **Persistência/Dados**: `expo-sqlite` (bancos `ACF.sqlite`, `AS21.sqlite`, `NTLH.sqlite`), `expo-file-system/legacy`, `expo-asset` e `@react-native-async-storage/async-storage` (preferências globais, favoritos e última leitura)
- **Estilização/Tema**: `react-native-paper` + tokens centralizados em `styles/styles.ts` (`LIGHT_COLORS` / `DARK_COLORS`) via `contexts/app.context.tsx`
- **Ícones**: `lucide-react-native`
- **Testes**: `node --experimental-strip-types --test __tests__/*.test.ts` (`npm test`)
- **Lint**: `eslint-config-expo/flat` (`eslint.config.js`)

## Estrutura de Arquivos Importantes

```text
app/_layout.tsx                  # AppProvider, ThemeProvider, PaperProvider, StatusBar, NavigationBar
app/(tabs)/_layout.tsx           # Abas: configuration, bible, index, explore, bookmarks
app/(tabs)/configuration.tsx     # Configurações globais (tema, fonte, quebra de linha, tradução)
app/(tabs)/bible/*.tsx           # Stack da Bíblia (books, chapters, verses, search)
app/(tabs)/bookmarks.tsx         # Versículos favoritos
components/tab_header.tsx        # Cabeçalho das abas e popover rápido de leitura sincronizado
components/bible_pages_header.tsx# Cabeçalho interno do stack bíblico
components/dialog_save_favorites.tsx # Modal de compartilhar/salvar favorito
constants/preferences.ts         # Chaves, defaults, validadores e registro de traduções
contexts/app.context.tsx         # Estado global de preferências (fonte, quebra, tema, tradução)
hooks/usePersistedState.ts       # Persistência em AsyncStorage
services/db.ts                   # Singleton por tradução para ACF, AS21 e NTLH (.sqlite)
styles/styles.ts                 # Paletas LIGHT_COLORS / DARK_COLORS e getThemeColors()
utils/local_storage.ts           # Favoritos e última leitura
assets/sqlite/*.sqlite           # Bancos bíblicos somente leitura (ACF, AS21, NTLH)
__tests__/preferences.test.ts    # Testes unitários das preferências e registro de traduções
docs/                            # Documentação técnica detalhada
```

## Comandos Importantes

| Comando | Finalidade |
| --- | --- |
| `npm start` | Inicia o Expo / Metro Bundler |
| `npm run android` | Executa no Android |
| `npm run ios` | Executa no iOS (macOS) |
| `npm run lint` | Executa `expo lint` (deve passar com exit code 0) |
| `npx tsc --noEmit` | Verificação de tipos TypeScript |

- **Nunca execute `npm run reset-project`** (`scripts/reset-project.js` é resíduo do template Expo e apaga/move diretórios do projeto).
- Não há suíte de testes automatizados configurada ainda.

## Padrões e Convenções Existentes

- **Alias de imports**: prefira `@/` (ex.: `@/services/db`, `@/types/types`) conforme `tsconfig.json`.
- **SQL seguro**: use sempre consultas parametrizadas com `?` em `services/db.ts`, nunca interpolação de strings.
- **Imutabilidade do banco bíblico**: trate `assets/sqlite/ACF.sqlite` como somente leitura. Se precisar salvar dados do usuário (favoritos, notas, histórico), crie um banco separado ou mecanismo dedicado.
- **Tipagem**: `strict: true` está ativo. Não introduza novos `any` nem non-null assertions (`!`). Ao criar ou alterar rotas do stack, defina/mantenha tipagem explícita para parâmetros.
- **Organização de arquivos**:
  - Hoje `app/screens/` está dentro do diretório do Expo Router (`app/`), o que pode gerar rotas automáticas indesejadas. **Não crie novos componentes utilitários dentro de `app/`**; crie `components/`, `hooks/` ou `utils/` na raiz quando precisar reutilizar código.
- **Reutilização de componentes**: antes de criar UI repetida entre telas, extraia para `components/`.
- **Identidade visual e temas**:
  - O `TamaguiProvider` já está configurado com `constants/themes.ts` (paletas `light`/`dark`, `accent` em hue 250, e subtemas `warning`/`error`/`success`) e fonte `Inter`.
  - Ao evoluir ou criar novas telas, prefira consumir os tokens do tema Tamagui para garantir compatibilidade com modo claro e escuro.
  - Não altere a interface visual existente sem solicitação explícita.

## Compatibilidade com Expo e React Native

- O projeto roda com **Expo SDK 54**, **React 19.1**, **React Native 0.81** e **`newArchEnabled: true`**.
- Sempre prefira pacotes compatíveis com o SDK via `npx expo install <pacote>` em vez de atualizar versões arbitrariamente.
- Preserve `config.resolver.assetExts.push('sqlite')` em `metro.config.js` e `declare module "*.sqlite";` em `@types/declarations.d.ts`.
- Mantenha `"react-native-reanimated/plugin"` como último plugin em `babel.config.js`.
- Não versione pastas nativas geradas (`android/`, `ios/`) sem motivo explícito — elas estão no `.gitignore`.

## Cuidados ao Modificar Funcionalidades

1. **Navegação híbrida**: `SearchScreen` está na aba `explore`, fora do `BibleStack` de `index.tsx`. Ao corrigir ou adicionar navegação entre telas, confirme em qual navigator a rota está registrada.
2. **Abertura do banco**: `services/db.ts` ainda usa `expo-file-system/legacy` e não faz cache singleton da conexão. Evite adicionar novas chamadas diretas a `SQLite.openDatabaseAsync` fora de `services/db.ts`.
3. **Consultas de busca**: `verse` tem 31.102 linhas e nenhum índice SQLite. Sempre considere `LIMIT`/paginação ao alterar `search()`.
4. **Arquivos preexistentes não solicitados**: não remova `scripts/reset-project.js`, assets antigos ou `.tamagui/tamagui.config.json` sem pedido explícito do usuário.

## Procedimento de Validação

Após qualquer alteração de código:

1. Execute `npm run lint` e garanta que passe sem erros.
2. Execute `npx tsc --noEmit` (verifique que não foram introduzidos **novos** erros além dos 8 preexistentes listados em [`docs/technical-debt.md`](./docs/technical-debt.md)).
3. Se houver alteração de fluxo em `services/db.ts` ou telas, teste manualmente em emulador/dispositivo (ou valide com testes automatizados quando forem adicionados).
4. Não altere `package-lock.json` nem dependências fora do escopo da tarefa.
