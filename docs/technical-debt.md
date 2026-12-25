# Diagnóstico Técnico e Débitos Técnicos

Este documento registra problemas, riscos, inconsistências e oportunidades de melhoria identificados durante a análise estática do repositório **sem aplicar correções nesta etapa**.

## Resumo por Prioridade

| Prioridade | Quantidade | Foco Principal |
| --- | --- | --- |
| **Alta (P1)** | 3 | Navegação quebrada na busca, erros de tipagem TypeScript preexistentes, ausência de singleton/tratamento na abertura do SQLite |
| **Média (P2)** | 5 | Arquitetura híbrida de rotas, temas Tamagui não aplicados às telas, busca sem índice/limite, placeholders em tela de leitura, ausência de testes |
| **Baixa (P3)** | 5 | Resíduos do template Expo, dependências diretas não utilizadas, artefato gerado `.tamagui/` versionado, configurações pendentes para build nativo, arquivo `.cursor/mcp.json` |

---

## Alta Prioridade (P1)

### 1. Navegação de `SearchScreen` para `Verses` fora do escopo do navegador
- **Local**: [`app/screens/SearchScreen.tsx`](../app/screens/SearchScreen.tsx) (linhas 8–10) e [`app/(tabs)/explore.tsx`](../app/(tabs)/explore.tsx).
- **Problema**: `SearchScreen` chama `navigation.navigate('Verses', { bookId, chapter, bookName })`, mas a rota `'Verses'` existe apenas dentro do `BibleStack` definido em [`app/(tabs)/index.tsx`](../app/(tabs)/index.tsx). Além disso, `navigation` é tipado como `any`.
- **Impacto**: Ao tocar em um resultado de busca, a navegação não encontra a rota `'Verses'` no navegador da aba `explore`.
- **Possível solução**: Unificar a navegação usando Expo Router (ex.: rota `/verses`) ou navegar explicitamente para a aba `index` passando a tela aninhada (`Verses`) e seus parâmetros.

### 2. Erros preexistentes na verificação de tipos TypeScript (`tsc --noEmit`)
- **Locais**:
  - [`app/(tabs)/index.tsx`](../app/(tabs)/index.tsx) (linhas 20 e 25): `'route.params' is possibly 'undefined'` e propriedades `bookName` / `chapter` inexistentes no tipo `object`.
  - [`app/screens/BooksScreen.tsx`](../app/screens/BooksScreen.tsx) (linha 23): erro `TS2345` ao chamar `navigation.navigate('Chapters', ...)`.
  - [`app/screens/ChaptersScreen.tsx`](../app/screens/ChaptersScreen.tsx) (linha 22): erro `TS2345` ao chamar `navigation.navigate('Verses', ...)`.
- **Total**: **8 erros** (`TSC_EXIT=2`).
- **Impacto**: Impede validação estática confiável e favorece bugs em parâmetros de navegação.
- **Possível solução**: Definir `BibleStackParamList` (caso mantenha React Navigation) ou migrar para rotas tipadas do Expo Router (`typedRoutes: true` já está ativo em `app.json`).

### 3. Abertura do SQLite sem singleton e uso de `expo-file-system/legacy`
- **Local**: [`services/db.ts`](../services/db.ts).
- **Problemas**:
  1. `openDatabase()` é chamado em toda consulta (`getBooks`, `getChapters`, `getVerses`, `search`) sem cache/singleton da conexão.
  2. Não há `try/catch` nem garantia explícita de `asset.downloadAsync()` antes de acessar `asset.uri`.
  3. Importa `expo-file-system/legacy` em `expo-file-system ~19.0.14`, expondo o projeto a futura remoção da API legada.
  4. Falha em `openDatabase()` ou nas consultas não é tratada nas telas (`BooksScreen`, `ChaptersScreen`, `VersesScreen`, `SearchScreen`), sem estados de carregamento (`loading`) ou erro.
- **Possível solução**: Implementar inicialização singleton (promise compartilhada), tratamento de erros e estados de loading/error nas telas, e planejar migração para a API atual do `expo-file-system`.

---

## Média Prioridade (P2)

### 4. Arquitetura de navegação híbrida e arquivos de tela dentro de `app/`
- **Locais**: `app/screens/*.tsx` e `app/(tabs)/index.tsx`.
- **Problema**: Mistura **Expo Router** (abas e root stack) com **`@react-navigation/native-stack`** (stack da Bíblia). Colocar `BooksScreen`, `ChaptersScreen`, `SearchScreen` e `VersesScreen` dentro de `app/screens/` faz com que o Expo Router possa tratá-los como rotas automáticas indesejadas.
- **Possível solução**: Mover componentes de tela não-rota para fora de `app/` (ex.: `screens/` ou `features/`) **ou** adotar integralmente rotas baseadas em arquivos do Expo Router.

### 5. Desconexão entre sistema de temas Tamagui e telas + `colorScheme!`
- **Locais**: [`app/_layout.tsx`](../app/_layout.tsx) (linha 39), [`constants/themes.ts`](../constants/themes.ts) e todas as telas em `app/screens/`.
- **Problemas**:
  - `TamaguiProvider` recebe `defaultTheme={colorScheme!}` usando non-null assertion (`!`), sendo que `useColorScheme()` pode retornar `null` ou `undefined`.
  - As telas usam `View`, `Text` e `StyleSheet.create` com cores fixas claras (`#f4f4f4`, `#ccc`, `#eee`, `gray`), ignorando o modo escuro e os tokens definidos em `constants/themes.ts`.
  - A fonte `Inter` carregada em `app/_layout.tsx` não é aplicada nos estilos das telas.
- **Possível solução**: Usar `colorScheme === 'dark' ? 'dark' : 'light'` no `TamaguiProvider` e criar componentes reutilizáveis estilizados com tokens Tamagui (ou `useThemeColor`).

### 6. Desempenho e limitações da busca textual e ausência de índices SQLite
- **Local**: [`services/db.ts`](../services/db.ts) e [`assets/sqlite/ACF.sqlite`](../assets/sqlite/ACF.sqlite).
- **Problemas**:
  - `search()` executa `WHERE v.text LIKE '%query%'` sobre **31.102 versículos** sem índice e sem cláusula `LIMIT`.
  - As tabelas `book` e `verse` em `ACF.sqlite` não possuem índices (`INDEXES: []`), `PRIMARY KEY` nem `FOREIGN KEY` declarados.
  - Termos curtos podem retornar milhares de itens de uma vez e causar lentidão na `FlatList`.
- **Possível solução**: Adicionar `LIMIT`/paginação em `search()`, avaliar índices em `verse(book_id, chapter)` e eventualmente FTS5 / normalização sem acentos.

### 7. Código temporário / placeholders em `VersesScreen` e abas
- **Locais**: [`app/screens/VersesScreen.tsx`](../app/screens/VersesScreen.tsx) (linhas 23–27) e [`app/(tabs)/_layout.tsx`](../app/(tabs)/_layout.tsx) (linhas 14 e 21).
- **Problemas**:
  - Dois `<Button>Lorem ipsum</Button>` do Tamagui estão presentes no topo de `VersesScreen`.
  - O clique no versículo dispara `alert(\`Clicou no versículo ${v.verse}!\`)`.
  - Os ícones das abas são letras simples (`<Text>B</Text>` e `<Text>P</Text>`), apesar de `@expo/vector-icons` já estar instalado.
- **Possível solução**: Remover os botões de teste quando a UI de leitura for refinada e substituir ícones textuais por ícones vetoriais.

### 8. Ausência de testes automatizados
- **Local**: Repositório inteiro (`package.json`).
- **Problema**: Não há script `test`, framework de testes (Jest / React Native Testing Library) nem testes unitários para `services/db.ts` ou fluxos de tela.
- **Possível solução**: Adicionar `jest-expo` e criar testes unitários cobrindo `services/db.ts` (com mock de SQLite) e fluxos principais das telas.

---

## Baixa Prioridade (P3)

### 9. Arquivos e scripts residuais do template `create-expo-app`
- **Locais**:
  - [`scripts/reset-project.js`](../scripts/reset-project.js) e script `"reset-project"` em `package.json`.
  - Imagens não referenciadas em `assets/images/`: `react-logo.png`, `react-logo@2x.png`, `react-logo@3x.png`, `partial-react-logo.png`.
- **Risco**: Execução acidental de `npm run reset-project` move/apaga `app/`, `constants/` e `scripts/`.
- **Possível solução**: Remover o script e os assets não utilizados após confirmação.

### 10. Dependências possivelmente não utilizadas e checagem de versões
- **Local**: [`package.json`](../package.json).
- **Observação**: Pacotes listados diretamente sem importação explícita nos arquivos `.ts`/`.tsx` atuais (alguns podem ser *peer dependencies* exigidas por Expo Router, React Navigation ou Tamagui):
  - `@expo/vector-icons`, `@react-navigation/bottom-tabs`, `@react-navigation/elements`, `@tamagui/font-inter`, `expo-constants`, `expo-haptics`, `expo-image`, `expo-linear-gradient`, `expo-linking`, `expo-symbols`, `expo-system-ui`, `expo-web-browser`, `babel-plugin-module-resolver`.
- **Possível solução**: Auditar com `npx expo-doctor` e verificar quais podem ser removidas ou atualizadas de forma compatível com o Expo SDK 54.

### 11. Artefato gerado `.tamagui/tamagui.config.json` versionado
- **Local**: `.tamagui/tamagui.config.json` (~1,89 MB).
- **Problema**: Arquivo gerado automaticamente pelo compilador Tamagui infla diffs e o tamanho do repositório.
- **Possível solução**: Avaliar adição de `.tamagui/` ao `.gitignore` caso não seja exigido pelo fluxo de build.

### 12. Configurações pendentes para builds nativos / lojas
- **Local**: [`app.json`](../app.json).
- **Observação**: Faltam `android.package`, `ios.bundleIdentifier` e um arquivo `eas.json` com perfis de build (development/preview/production).
- **Possível solução**: Definir identificadores de pacote e configurar EAS Build quando o app for preparado para distribuição.

### 13. Arquivo local de IDE (`.cursor/mcp.json`) versionado
- **Local**: [`.cursor/mcp.json`](../.cursor/mcp.json).
- **Problema**: Contém URL local (`127.0.0.1:63266`) e header `nonce` específicos de uma sessão do RadonAi no Cursor.
- **Possível solução**: Mover para `.gitignore` em etapa futura de higiene do repositório.

---

## Observações Menores

- **Inconsistência em `types/types.ts`**: A interface `Book` omite `book_reference_id`, presente na tabela `book` de `ACF.sqlite`.
- **`logTimings: true` em `babel.config.js`**: Imprime logs de compilação do Tamagui em cada build.
- **Alinhamento justificado em `VersesScreen`**: `textAlign: 'justify'` pode gerar espaçamentos irregulares em palavras longas em telas estreitas.
- **Alteração local preexistente em `package-lock.json`**: No momento desta análise, `package-lock.json` já apresentava modificações locais não comitadas (preservadas intactas).
