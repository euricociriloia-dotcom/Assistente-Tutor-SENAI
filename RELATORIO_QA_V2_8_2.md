# Relatorio QA V2.8.2

## Execucao automatizada

Executada em 2026-07-29 no Windows com Node.js 24.18.0, npm 11.16.0 e Playwright Chromium 149.

| Comando | Resultado | Cobertura principal |
| --- | --- | --- |
| `npm test` | OK | Sintaxe JavaScript, unidades e manifesto MV3 |
| `npm run test:browser` | OK | Painel, abas, responsividade simulada, notas, exportacao, paginacao, comunicacao, importacao CSV/XLSX e fixtures |

Os cenarios automatizados confirmam contexto sem curso, atualizacao automatica ao abrir, responsividade desktop/mobile, reducao de movimento, nota zero, ausencias de nota, conflito de fontes, estado Verificar, paginacao de notas e correcoes, filtro de grupo, storage isolado, rascunho Moodle e navegacao autorizada. A relacao completa esta em `MATRIZ_RASTREABILIDADE_V2_8_2.md`.

A persistencia tambem possui regressao para indisponibilidade temporaria de `chrome.storage.local`, mantendo a extensao funcional com memoria da aba ate a API voltar a responder.

## Ambientes ainda nao executados

- Tablet e celular manuais nos dois hosts sao recomendados, mas nao obrigatorios
  para o gate institucional de desktop.

## Execucao manual declarada

Em 2026-07-29, o responsavel confirmou resultado satisfatorio do roteiro
autenticado em `ead.fieg.com.br` e `ead.senai.br`, nos navegadores Chrome e
Edge em desktop. Essa cobertura atende a matriz obrigatoria de release em
`08-TESTING-QA.md`. O registro detalhado e anonimizado pode ser mantido em
`REGISTRO_VALIDACAO_MANUAL.md`.

## Risco residual

O HTML entregue pelo Moodle pode variar por tema, permissao, idioma, plugin e versao. A extensao marca cobertura parcial e bloqueia conclusoes automaticas quando nao obtiver evidencia suficiente. A validacao manual autenticada obrigatoria para release institucional foi declarada como satisfatoria; registre futuras execucoes em `REGISTRO_VALIDACAO_MANUAL.md`.

Antes da proxima distribuicao institucional, registre tambem a importacao CSV e XLSX na correcao rapida em Chrome e Edge, incluindo os bloqueios de aluno duplicado, nao encontrado e nota fora da faixa.
