# the-bible

Aplicativo pessoal da Bíblia Sagrada em português (**Almeida Corrigida e Fiel — 1994, SBTB**), desenvolvido com **React Native**, **Expo** e **TypeScript**, com funcionamento **offline** baseado em banco de dados SQLite embarcado.

## Funcionalidades Atuais

- **Listagem de livros** dividida entre **Antigo Testamento** (39 livros) e **Novo Testamento** (27 livros).
- **Grade de capítulos** (5 colunas) para navegação rápida dentro de cada livro (1.189 capítulos no total).
- **Leitura de versículos** em fluxo contínuo por capítulo (31.102 versículos em `ACF.sqlite`).
- **Busca textual** por substring na Bíblia inteira via consulta SQL `LIKE`.
- **Tema claro e escuro** global com persistência local (`AsyncStorage`) e aplicação imediata em todas as telas.
- **Personalização de fontes** (tamanho de `10` a `34` e família: Padrão, Serifada e Monoespaçada) com **prévia dinâmica** em Configurações e sincronização em tempo real com o menu rápido da leitura.
- **Quebra de linha** por versículo configurável tanto nas Configurações quanto na leitura, com persistência e sincronização global.
- **Múltiplas traduções bíblicas offline** em SQLite (`ACF`, `AS21` e `NTLH`) com troca imediata preservando livro, capítulo e versículo atuais.
- **Favoritos**, **última leitura** ("Continuar lendo"), **versículo do dia** e **busca textual** parametrizada com limite.

> [!NOTE]
> Este aplicativo encontra-se em estágio inicial/funcional. Favoritos, anotações, histórico de leitura, troca de tradução e compartilhamento **ainda não estão implementados**.

## Tecnologias Utilizadas

| Tecnologia | Versão (`package.json`) | Papel no projeto |
| --- | --- | --- |
| React Native | `0.81.4` | Framework mobile multiplataforma |
| Expo SDK | `~54.0.7` | Runtime, toolchain, build e APIs nativas |
| React | `19.1.0` | Biblioteca de interface |
| TypeScript | `~5.9.2` | Tipagem estática (`strict: true`) |
| Expo Router | `~6.0.4` | Roteamento raiz e navegação por abas |
| React Navigation Native Stack | `^7.3.26` | Stack de telas da aba Bíblia |
| `expo-sqlite` | `~16.0.8` | Leitura do banco bíblico local |
| `expo-file-system` / `expo-asset` | `~19.0.14` / `~12.0.8` | Cópia do arquivo `ACF.sqlite` para armazenamento local |
| Tamagui | `^1.132.24` | Sistema de temas e componentes UI (adoção parcial) |
| `@expo-google-fonts/inter` | `^0.4.2` | Tipografia `Inter` |
| ESLint (`eslint-config-expo`) | `^9.25.0` / `~10.0.0` | Análise estática de código |

## Arquitetura

O aplicativo combina **Expo Router** (layout raiz e abas inferiores) com **React Navigation Native Stack** (navegação entre livros, capítulos e versículos). Os dados são lidos diretamente do arquivo `assets/sqlite/ACF.sqlite`, empacotado via Metro e copiado para `FileSystem.documentDirectory/SQLite/ACF.sqlite` na primeira execução.

```mermaid
flowchart TD
    Root["app/_layout.tsx<br/>Fontes, SplashScreen, Temas"] --> Tabs["app/(tabs)/_layout.tsx<br/>Abas: Bíblia e Busca"]
    Tabs --> BibleStack["app/(tabs)/index.tsx<br/>Native Stack"]
    Tabs --> Explore["app/(tabs)/explore.tsx<br/>SearchScreen"]
    BibleStack --> Books["BooksScreen"]
    BibleStack --> Chapters["ChaptersScreen"]
    BibleStack --> Verses["VersesScreen"]
    Books --> DB["services/db.ts"]
    Chapters --> DB
    Verses --> DB
    Explore --> DB
    DB --> SQLite["assets/sqlite/ACF.sqlite"]
```

Para detalhes completos, consulte [`docs/architecture.md`](./docs/architecture.md).

## Estrutura de Diretórios

```text
the-bible/
├── @types/
│   └── declarations.d.ts        # Declaração de módulo para imports *.sqlite
├── app/
│   ├── _layout.tsx              # Layout raiz (fontes, TamaguiProvider, ThemeProvider)
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Abas inferiores (Bíblia / Busca)
│   │   ├── index.tsx            # BibleStack (Books -> Chapters -> Verses)
│   │   └── explore.tsx          # Wrapper da aba de busca (SearchScreen)
│   └── screens/
│       ├── BooksScreen.tsx      # Listagem de livros (AT / NT)
│       ├── ChaptersScreen.tsx   # Grade de capítulos (5 colunas)
│       ├── VersesScreen.tsx     # Leitura de versículos
│       └── SearchScreen.tsx     # Busca textual na Bíblia
├── assets/
│   ├── images/                  # Ícones, splash screen e resíduos do template Expo
│   └── sqlite/
│       └── ACF.sqlite           # Banco SQLite ACF 1994 (~4,37 MB)
├── constants/
│   └── themes.ts                # Paletas claro/escuro e subtemas Tamagui
├── docs/                        # Documentação técnica do projeto
├── scripts/
│   └── reset-project.js         # Script residual do template Expo (não executar)
├── services/
│   └── db.ts                    # Provisionamento e consultas ao SQLite
├── types/
│   └── types.ts                 # Interfaces TypeScript (Book, Chapter, Verse, SearchResult)
├── app.json                     # Configuração Expo (New Arch, plugins, experimentos)
├── babel.config.js              # Babel + @tamagui/babel-plugin + Reanimated
├── eslint.config.js             # Configuração flat do ESLint
├── metro.config.js              # Suporte a assets .sqlite no Metro
├── tamagui.config.ts            # Configuração principal do Tamagui
└── tsconfig.json                # Configuração TypeScript (strict + alias @/*)
```

## Pré-requisitos

- **Node.js** (testado em `v24.12.0`) e **npm** (`11.21.1`)
- **Expo Go** no celular **ou** emulador Android (Android Studio) / simulador iOS (Xcode, apenas macOS)

## Instalação

```bash
npm install
```

## Comandos para Desenvolvimento

```bash
# Inicia o servidor de desenvolvimento Expo
npm start

# Executa no Android (emulador ou dispositivo via USB)
npm run android

# Executa no iOS (apenas macOS)
npm run ios

# Executa na Web (compatibilidade de SQLite/FileSystem na web não validada)
npm run web

# Executa o linter (ESLint)
npm run lint

# Verifica tipagens TypeScript
npx tsc --noEmit
```

> [!WARNING]
> **Não execute `npm run reset-project`**. Trata-se de um script residual do template `create-expo-app` que move ou remove as pastas `app/`, `constants/` e `scripts/`.

## Builds (Android e iOS)

O projeto utiliza o fluxo gerenciado do Expo (CNG / Prebuild), sem pastas nativas `android/` e `ios/` versionadas. Atualmente **não há** arquivo `eas.json` nem `android.package` / `ios.bundleIdentifier` configurados em `app.json`.

Para gerar builds futuramente, configure os identificadores nativos em `app.json` e utilize o **EAS Build** (`npx eas-cli build:configure`) ou gere os projetos nativos localmente (`npx expo prebuild`).

## Variáveis de Ambiente

O código da aplicação **não utiliza** arquivos `.env` ou chaves de API. As únicas referências a `process.env` no repositório são:

- `TAMAGUI_TARGET = "native"` (definido em [`babel.config.js`](./babel.config.js))
- `TAMAGUI_ENVIRONMENT` e `NODE_ENV` (trecho padrão gerado em [`constants/themes.ts`](./constants/themes.ts))

## Documentação Técnica

- [`AGENTS.md`](./AGENTS.md) — Diretrizes e contexto rápido para agentes de IA
- [`docs/architecture.md`](./docs/architecture.md) — Arquitetura, camadas e fluxo de dados
- [`docs/features.md`](./docs/features.md) — Funcionalidades existentes e fluxos de usuário
- [`docs/navigation.md`](./docs/navigation.md) — Navegação híbrida (Expo Router + Native Stack)
- [`docs/components.md`](./docs/components.md) — Telas, sistema de temas Tamagui, fontes e assets
- [`docs/services.md`](./docs/services.md) — Camada de dados (`services/db.ts`)
- [`docs/data-model.md`](./docs/data-model.md) — Schema SQLite `ACF.sqlite`, metadados e tipagens
- [`docs/development.md`](./docs/development.md) — Setup, comandos e configurações de plataforma
- [`docs/preferences.md`](./docs/preferences.md) — Preferências globais (tema, fontes, quebra de linha e traduções)
- [`docs/performance.md`](./docs/performance.md) — Auditoria, métricas SQLite e otimizações de performance
- [`docs/technical-debt.md`](./docs/technical-debt.md) — Diagnóstico técnico e débitos priorizados

## Limitações Conhecidas

- A navegação de um resultado em `SearchScreen` para `Verses` está fora do escopo do `BibleStack` (ver [`docs/navigation.md`](./docs/navigation.md)).
- `npx tsc --noEmit` possui **8 erros preexistentes** ligados à falta de tipagem do `NativeStack` em `app/(tabs)/index.tsx`, `BooksScreen.tsx` e `ChaptersScreen.tsx`.
- `VersesScreen.tsx` contém botões placeholder `"Lorem ipsum"` e usa `alert()` ao tocar em um versículo.
- As telas usam cores fixas claras via `StyleSheet`, ainda sem respeitar o tema escuro do Tamagui.
- Não há testes automatizados nem `eas.json` configurados.
- `assets/sqlite/ACF.sqlite` não possui índices nem a busca utiliza `LIMIT`.
