# Guia de Desenvolvimento

## Pré-requisitos

- **Node.js** (no ambiente analisado: `v24.12.0`) e **npm** (`11.21.1`).
- **Expo Go** no dispositivo físico (Android/iOS), **Android Studio** (emulador Android) ou **Xcode** (simulador iOS, apenas macOS).
- Para builds nativos locais ou na nuvem: **EAS CLI** (`eas-cli`) ou `npx expo prebuild` (não há `eas.json` configurado atualmente).

## Instalação

```bash
npm install
```

## Comandos Disponíveis (`package.json`)

| Comando | Ação executada | Observação |
| --- | --- | --- |
| `npm start` | `expo start` | Inicia o Metro Bundler e exibe QR code / menu de plataformas |
| `npm run android` | `expo start --android` | Abre no emulador ou dispositivo Android conectado |
| `npm run ios` | `expo start --ios` | Abre no simulador iOS (requer macOS) |
| `npm run web` | `expo start --web` | Inicia a versão web (compatibilidade de `expo-sqlite` e `expo-file-system/legacy` na web não foi validada) |
| `npm run lint` | `expo lint` | Executa ESLint com `eslint-config-expo/flat` |
| `npm run reset-project` | `node ./scripts/reset-project.js` | **Atenção:** script residual do template Expo que move/apaga `app/`, `constants/`, `scripts/`, etc. Não executar! |

## Verificação de Tipos TypeScript

Não há script `typecheck` no `package.json`. Execute diretamente:

```bash
npx tsc --noEmit
```

## Configurações do Ambiente

- **TypeScript** ([`tsconfig.json`](../tsconfig.json)): `strict: true`, alias `@/*` apontando para `./*`, estende `expo/tsconfig.base`.
- **Babel** ([`babel.config.js`](../babel.config.js)): define `TAMAGUI_TARGET = "native"`, usa `babel-preset-expo`, `@tamagui/babel-plugin` (com `logTimings: true`) e `react-native-reanimated/plugin`.
- **Metro** ([`metro.config.js`](../metro.config.js)): adiciona extensão `'sqlite'` em `config.resolver.assetExts`.
- **ESLint** ([`eslint.config.js`](../eslint.config.js)): configuração flat com `eslint-config-expo/flat`, ignorando `dist/*`.
- **VS Code** ([`.vscode/settings.json`](../.vscode/settings.json)): habilita `source.fixAll`, `source.organizeImports` e `source.sortMembers` ao salvar; recomenda extensão `expo.vscode-expo-tools`.
- **Variáveis de ambiente**: nenhuma variável `.env` é utilizada pelo código da aplicação (apenas `process.env.TAMAGUI_TARGET` em `babel.config.js` e `process.env.TAMAGUI_ENVIRONMENT` / `NODE_ENV` no snippet padrão de `constants/themes.ts`).

## Configurações de Plataforma (`app.json`)

| Plataforma | Configurações relevantes |
| --- | --- |
| **Geral** | `name: "the-bible"`, `slug: "the-bible"`, `version: "1.0.0"`, `orientation: "portrait"`, `scheme: "thebible"`, `userInterfaceStyle: "automatic"`, `newArchEnabled: true` |
| **Android** | `adaptiveIcon` com imagens foreground/background/monochrome e fundo `#E6F4FE`; `edgeToEdgeEnabled: true`; `predictiveBackGestureEnabled: false` |
| **iOS** | `supportsTablet: true` (sem `bundleIdentifier` configurado ainda) |
| **Web** | `output: "static"`, `favicon: "./assets/images/favicon.png"` |
| **Plugins** | `expo-router`, `expo-splash-screen` (fundo `#ffffff` claro / `#000000` escuro), `expo-sqlite`, `expo-asset` |
| **Experimentos** | `typedRoutes: true`, `reactCompiler: true` |

## Builds

Atualmente **não há** arquivo `eas.json` nem pastas nativas (`android/`, `ios/`) versionadas. Para gerar builds futuramente, será necessário definir `bundleIdentifier` (iOS) / `package` (Android) em `app.json` e configurar perfis de build via **EAS Build** (`npx eas-cli build:configure`) ou gerar projetos nativos localmente (`npx expo prebuild`).

## Testes

Não há framework de testes instalado ou configurado (`jest`, `react-native-testing-library`, etc.) e não existem arquivos de teste no repositório.
