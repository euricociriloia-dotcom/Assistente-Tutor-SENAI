# 02. Arquitetura

## 1. Estilo atual

Extensão Manifest V3, sem framework de frontend e sem servidor próprio. O código roda como content scripts e usa a sessão autenticada já existente no Moodle.

## 2. Componentes

### `manifest.json`

Define domínios, content scripts, permissões mínimas, service worker e ícones.

### `background/service-worker.js`

Recebe clique no ícone da extensão e envia `MAT_TOGGLE_PANEL` à aba ativa.

### `content/namespace.js`

Cria namespace `MAT`, versão e estado global de execução.

### `content/utils.js`

Funções puras: texto, número, nota, datas, curso, URL, concorrência, hash, download e escape.

### `content/storage.js`

Abstração de `chrome.storage.local`, separada por `host + courseId`.

### `content/adapters.js`

Interpreta páginas Moodle. Contém adapter base e adaptações por ambiente.

### `content/collectors.js`

Orquestra downloads autorizados, parsing, paginação, concorrência, progresso e construção do snapshot.

### `content/rules.js`

Calcula métricas, confiança, riscos, ações recomendadas e tarefas.

### `content/exporters.js`

Gera CSV, Excel compatível e JSON.

### `content/ui.js`

Cria launcher, painel, abas, cartões, tabelas, detalhes, eventos e comunicação.

### `content/main.js`

Inicializa contexto, executa análise, executa relatório de notas, trata mensagens e mudança de contexto.

## 3. Fluxo principal

```text
Página Moodle
  -> content scripts
  -> detectCourse
  -> carregar configurações/snapshot
  -> renderizar botão e painel
  -> usuário abre painel
  -> refreshAnalysis
  -> collectors
  -> adapters analisam documentos
  -> rules enriquecem snapshot
  -> storage persiste
  -> UI renderiza
```

## 4. Coleta de dados

- Usar URLs oficiais da interface Moodle.
- Usar `fetch` com `credentials: include`.
- Respeitar limites de concorrência e intervalo.
- Priorizar DOM vivo da página atual quando ele contém dados mais completos.
- Fazer parsing em `DOMParser` para páginas obtidas por fetch.
- Registrar `sourceUrl`, status HTTP, duração, seletor/tabela reconhecida e avisos.

## 5. Estado

O estado em memória fica em `MAT.state`. Dados persistentes ficam no storage local e nunca devem depender apenas de objetos globais.

## 6. Separação de responsabilidades

- Adapters não classificam risco.
- Rules não fazem fetch.
- UI não deve fazer parsing de página Moodle.
- Exporters não devem alterar snapshot.
- Storage não deve conhecer HTML.
- Main apenas coordena.

## 7. Evolução recomendada

Sem necessidade de reescrita imediata, priorizar:

1. Fixtures HTML por ambiente.
2. Parsers puros testáveis.
3. Contratos JSDoc/TypeScript check.
4. Estado de confiança padronizado.
5. Event bus simples para reduzir acoplamento da UI.
6. Separação de adaptadores Goiás/CTM em arquivos próprios quando divergências crescerem.
