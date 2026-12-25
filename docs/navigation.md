# Navegação

O projeto utiliza uma **arquitetura de navegação híbrida**, combinando **Expo Router** (roteamento baseado em arquivos) com **React Navigation Native Stack** (declarativo).

## Estrutura de Rotas

```mermaid
flowchart LR
    Root["RootLayout (Expo Router Stack)<br/>app/_layout.tsx"] --> Tabs["TabLayout (Expo Router Tabs)<br/>app/(tabs)/_layout.tsx"]
    Tabs --> IndexTab["Aba: 'Bíblia'<br/>name='index' (BibleStack)"]
    Tabs --> ExploreTab["Aba: 'Busca'<br/>name='explore' (Explore)"]

    subgraph BibleStack["Native Stack (createNativeStackNavigator)"]
        Books["Books<br/>title: 'Bíblia ACF'"]
        Chapters["Chapters<br/>title: route.params.bookName"]
        Verses["Verses<br/>title: '{bookName} {chapter}'"]
        Books --> Chapters --> Verses
    end

    IndexTab --> BibleStack
    ExploreTab --> Search["SearchScreen"]
    Search -. "navigation.navigate('Verses', ...)<br/>(alvo fora deste navegador)" .-> Verses
```

## Configuração das Camadas

### 1. Stack Raiz — [`app/_layout.tsx`](../app/_layout.tsx)

- Exporta `unstable_settings = { initialRouteName: "(tabs)" }`.
- Renderiza um `<Stack>` do `expo-router` com apenas a tela `(tabs)` (`headerShown: false`).

### 2. Navegação por Abas — [`app/(tabs)/_layout.tsx`](../app/(tabs)/_layout.tsx)

- Renderiza `<Tabs screenOptions={{ headerShown: false }}>` do `expo-router`.
- Abas configuradas:

| `name` | Título (`options.title`) | Ícone atual (`tabBarIcon`) | Componente renderizado |
| --- | --- | --- | --- |
| `index` | `Bíblia` | `<Text style={{color: color}}>B</Text>` | `BibleStack` ([`app/(tabs)/index.tsx`](../app/(tabs)/index.tsx)) |
| `explore` | `Busca` | `<Text style={{color: color}}>P</Text>` | `Explore` → `SearchScreen` ([`app/(tabs)/explore.tsx`](../app/(tabs)/explore.tsx)) |

### 3. Stack da Bíblia — [`app/(tabs)/index.tsx`](../app/(tabs)/index.tsx)

Instancia `const Stack = createNativeStackNavigator()` **sem tipagem genérica de parâmetros**.

| Rota | Componente | Título no Header | Parâmetros esperados (`route.params`) |
| --- | --- | --- | --- |
| `Books` | `BooksScreen` | `'Bíblia ACF'` | Nenhum |
| `Chapters` | `ChaptersScreen` | `route.params.bookName` | `{ bookId: number; bookName: string }` |
| `Verses` | `VersesScreen` | `` `${route.params.bookName} ${route.params.chapter}` `` | `{ bookId: number; chapter: number; bookName: string }` |

## Pontos de Atenção Identificados

1. **Rotas implícitas indesejadas (`app/screens/`)**:
   O Expo Router trata todo arquivo dentro de `app/` (exceto `_layout.tsx` e grupos `(nome)`) como uma rota acessível. Como os arquivos `BooksScreen.tsx`, `ChaptersScreen.tsx`, `SearchScreen.tsx` e `VersesScreen.tsx` residem em `app/screens/`, o roteador pode expor rotas automáticas (`/screens/BooksScreen`, etc.) não utilizadas intencionalmente.
2. **Navegação cruzada entre abas (`SearchScreen` → `Verses`)**:
   `SearchScreen.tsx` chama `navigation.navigate('Verses', { bookId, chapter, bookName })`, mas `'Verses'` está registrado apenas dentro do `BibleStack` da aba `index`. No React Navigation, para navegar para uma tela aninhada em outra aba, o navegador pai precisaria expor essa rota ou usar navegação aninhada explícita (`navigate('index', { screen: 'Verses', params: ... })`), ou ainda unificar tudo via Expo Router.
3. **Ausência de tipagem de rotas no `NativeStack`**:
   Por não definir um `ParamList` tipado (ex.: `BibleStackParamList`), o TypeScript (`tsc --noEmit`) reporta erros em `app/(tabs)/index.tsx`, `BooksScreen.tsx` e `ChaptersScreen.tsx`.
4. **Esquema de deep linking**:
   `app.json` define `"scheme": "thebible"` e `"typedRoutes": true`, mas não há configuração explícita de deep linking para livros/capítulos/versículos.
