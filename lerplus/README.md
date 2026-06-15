# Ler+ — Plataforma Literária com IA

Fusão do frontend **Ler+** com o motor de classificação **MC.py** (TF-IDF / cosseno).

## Estrutura

```
lerplus/
├── index.html          ← app completo (SPA, uma única página)
└── assets/
    ├── style.css       ← design system dark
    ├── data.js         ← 200 livros classificados pela IA (do dataset_vetorizado.csv)
    └── app.js          ← toda a lógica: navegação, cards, filtros, perfil IA, modal
```

## Como usar

Abra `index.html` direto no navegador — nenhuma dependência ou servidor necessário.

## Páginas

| Página       | Descrição                                                      |
|--------------|----------------------------------------------------------------|
| Início       | Hero, busca rápida, top avaliados, cards de perfis             |
| Biblioteca   | Grade completa com filtro por perfil, busca e ordenação        |
| Categorias   | Filtro por perfil IA com pills clicáveis                       |
| Perfil IA    | Analisa títulos digitados e revela seu perfil literário        |
| Favoritos    | Livros salvos durante a sessão (ícone ♥ em cada card)          |

## Perfis IA (do MC.py)

- 🏰 **Arquitetura de Mundos** — fantasia, épicos, magia
- 🎨 **Heroína Visual** — quadrinhos, graphic novels, ilustrações
- 🌙 **Guardiã dos Sonhos** — conteúdo educativo, livros para crianças pequenas
- 🔍 **Detetive das Sombras** — suspense, mistério, thriller

## Dados

Os 200 livros vêm do `dataset_vetorizado.csv`, já classificados pelo algoritmo
TF-IDF + similaridade de cosseno do `MC.py`. O `data.js` é gerado a partir desse CSV.
