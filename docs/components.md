# Componentes, Telas e Temas

Atualmente o projeto **não possui** uma pasta `components/` nem componentes customizados reutilizáveis. Toda a interface é composta diretamente dentro dos arquivos de tela em `app/screens/` e layouts em `app/`.

## Telas Existentes

| Arquivo | Tipo | Biblioteca de UI | Estado Local | Propósito |
| --- | --- | --- | --- | --- |
| [`app/_layout.tsx`](../app/_layout.tsx) | Layout raiz | Expo Router, Tamagui (`TamaguiProvider`, `Theme`), RN Navigation (`ThemeProvider`) | `loaded` (`useFonts`) | Bootstrap de fontes, splash screen e temas |
| [`app/(tabs)/_layout.tsx`](../app/(tabs)/_layout.tsx) | Layout de abas | Expo Router (`Tabs`), React Native (`Text`) | Nenhum | Barra inferior com abas **Bíblia** e **Busca** |
| [`app/(tabs)/index.tsx`](../app/(tabs)/index.tsx) | Navigator | `@react-navigation/native-stack` | Nenhum | Stack interno (`Books`, `Chapters`, `Verses`) |
| [`app/(tabs)/explore.tsx`](../app/(tabs)/explore.tsx) | Wrapper de aba | — | Nenhum | Renderiza `<SearchScreen />` |
| [`app/screens/BooksScreen.tsx`](../app/screens/BooksScreen.tsx) | Tela | React Native (`View`, `Text`, `SectionList`, `TouchableOpacity`, `StyleSheet`) | `sections` | Lista de livros divididos por Testamento |
| [`app/screens/ChaptersScreen.tsx`](../app/screens/ChaptersScreen.tsx) | Tela | React Native (`View`, `Text`, `FlatList`, `TouchableOpacity`, `StyleSheet`) | `chapters` | Grade de 5 colunas com os capítulos do livro |
| [`app/screens/VersesScreen.tsx`](../app/screens/VersesScreen.tsx) | Tela | React Native (`ScrollView`, `Text`, `StyleSheet`) + **Tamagui (`Button`)** | `verses` | Leitura de versículos de um capítulo |
| [`app/screens/SearchScreen.tsx`](../app/screens/SearchScreen.tsx) | Tela | React Native (`View`, `Text`, `TextInput`, `FlatList`, `TouchableOpacity`, `StyleSheet`) | `query`, `results` | Campo de busca textual e lista de resultados |

## Sistema de Temas (Tamagui)

### Configuração

- [`tamagui.config.ts`](../tamagui.config.ts): estende `defaultConfig` de `@tamagui/config/v4` e injeta os temas customizados de [`constants/themes.ts`](../constants/themes.ts).
- [`babel.config.js`](../babel.config.js): define `process.env.TAMAGUI_TARGET = "native"` e habilita `@tamagui/babel-plugin` com `components: ["tamagui"]`, `config: "./tamagui.config.ts"` e `logTimings: true`.
- `.tamagui/tamagui.config.json`: artefato gerado de configuração (~1,89 MB) versionado no repositório.

### Paletas e Subtemas ([`constants/themes.ts`](../constants/themes.ts))

Construído via `createThemes` (`@tamagui/theme-builder`) usando `defaultComponentThemes`:

- **`base`**: paletas `darkPalette` e `lightPalette` em escala neutra levemente quente (`hsla(0, 15%, ...)`), além de escalas `green`, `red`, `yellow` de `@tamagui/colors` e tokens de sombra (`shadow1`–`shadow6`, `shadowColor`).
- **`accent`**: paleta em tom roxo/violeta (`hsla(250, 50%, ...)`).
- **`childrenThemes`**: `warning` (amarelo), `error` (vermelho) e `success` (verde).

> [!IMPORTANT]
> Existe uma **desconexão entre o sistema de temas configurado e as telas**:
> - `app/_layout.tsx` envolve o app em `TamaguiProvider` + `Theme` + `ThemeProvider` do React Navigation.
> - Porém, as telas `BooksScreen`, `ChaptersScreen`, `VersesScreen` e `SearchScreen` utilizam `Text`, `View` e `StyleSheet` nativos do React Native com cores fixas claras (`#f4f4f4`, `#ccc`, `#eee`, `gray`), sem ler tokens do tema escuro/claro.

## Fontes

Carregadas em [`app/_layout.tsx`](../app/_layout.tsx) via `useFonts` (`expo-font`):

| Alias | Fonte (`@expo-google-fonts/inter`) |
| --- | --- |
| `Inter` | `Inter_400Regular` |
| `InterBold` | `Inter_700Bold` |

O pacote `@tamagui/font-inter` está listado em `package.json`, mas não é importado no código-fonte atual.

## Assets Visuais (`assets/images/`)

| Arquivo | Tamanho | Referenciado em |
| --- | --- | --- |
| `icon.png` | 393 KB | `app.json` (`expo.icon`) |
| `splash-icon.png` | 17,5 KB | `app.json` (`plugins[expo-splash-screen].image`) |
| `favicon.png` | 1,1 KB | `app.json` (`web.favicon`) |
| `android-icon-foreground.png` | 78,8 KB | `app.json` (`android.adaptiveIcon.foregroundImage`) |
| `android-icon-background.png` | 17,5 KB | `app.json` (`android.adaptiveIcon.backgroundImage`) |
| `android-icon-monochrome.png` | 4,1 KB | `app.json` (`android.adaptiveIcon.monochromeImage`) |
| `react-logo.png` | 6,3 KB | Não referenciado (resíduo do template Expo) |
| `react-logo@2x.png` | 14,2 KB | Não referenciado (resíduo do template Expo) |
| `react-logo@3x.png` | 21,2 KB | Não referenciado (resíduo do template Expo) |
| `partial-react-logo.png` | 5,1 KB | Não referenciado (resíduo do template Expo) |
