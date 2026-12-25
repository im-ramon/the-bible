# Navegação e Referências Bíblicas

O projeto utiliza **Expo Router** para o layout raiz e abas inferiores, e um **Native Stack** (`createNativeStackNavigator`) para o fluxo interno da aba **Bíblia**.

## Hierarquia do Menu Bíblia

```mermaid
flowchart LR
    Books["books<br/>Livros (AT / NT)"] --> Chapters["chapters<br/>Grade de capítulos"]
    Chapters --> SelectVerse["select-verse<br/>Grade de versículos + ler do início"]
    SelectVerse --> Verses["verses<br/>Leitura com auto-rolagem e destaque"]
```

- **`app/(tabs)/bible/chapters.tsx`**: ao selecionar um capítulo, navega para `/(tabs)/bible/select-verse`.
- **`app/(tabs)/bible/select-verse.tsx`**: apresenta botão para ler o capítulo desde o início e grade de 5 colunas com todos os versículos (`1..N`) do capítulo na tradução ativa.
- **`components/bible_pages_header.tsx`**: voltar de `select-verse` ou `verses` retorna para `chapters`; voltar de `chapters` retorna para `books`.

## Navegação Universal por Referência Bíblica

Todas as navegações para a tela de leitura (`/(tabs)/bible/verses`) são centralizadas em [`utils/bibleNavigation.ts`](../utils/bibleNavigation.ts) por meio de `navigateToBibleReference(router, { bookId, chapter, bookName, verse? })`.

- Normaliza `bookId`, `chapter` e `verse` como inteiros positivos;
- Gera `scrollRequestId` único (`${timestamp}-${sequence}`), garantindo que toques repetidos no mesmo versículo ou em versículos do capítulo já aberto sempre disparem a auto-rolagem e o destaque temporário;
- É utilizado por:
  - [`app/(tabs)/bible/select-verse.tsx`](../app/(tabs)/bible/select-verse.tsx) (seleção manual no menu Bíblia);
  - [`app/(tabs)/bookmarks.tsx`](../app/(tabs)/bookmarks.tsx) (favoritos / versículos salvos);
  - [`app/(tabs)/bible/search.tsx`](../app/(tabs)/bible/search.tsx) (resultados da busca);
  - [`app/(tabs)/index.tsx`](../app/(tabs)/index.tsx) (versículo do dia e "Continuar lendo");
  - [`app/(tabs)/bible/verses.tsx`](../app/(tabs)/bible/verses.tsx) (navegação anterior/próximo capítulo).

## Auto-rolagem e Destaque Temporário

Implementados em [`app/(tabs)/bible/verses.tsx`](../app/(tabs)/bible/verses.tsx) e [`utils/verseScroll.ts`](../utils/verseScroll.ts):

- Usa `onTextLayout` para medir a posição vertical (`y`) e altura reais do versículo renderizado (funciona com qualquer tamanho de fonte, família, quebra de linha e tradução, sem `setTimeout` arbitrário);
- Centraliza o versículo na área segura da tela e evita rolar se já estiver confortavelmente visível;
- Aplica destaque suave compatível com os temas claro e escuro (`hexToRgba(colors.HIGHLIGHT_BG, alpha)`), que permanece por ~2 s e desaparece suavemente em ~0,9 s;
- Descarta carregamentos/animações obsoletos em navegações consecutivas rápidas.
