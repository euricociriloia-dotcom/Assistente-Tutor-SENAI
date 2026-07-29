# Matriz de rastreabilidade V2.8.2

## Requisitos funcionais

| Requisito | Evidencia de implementacao | Evidencia automatizada |
| --- | --- | --- |
| FR-001 a FR-005 | `manifest.json`, `content/main.js`, `content/ui.js` | `main.test.js`, `responsive_context_browser.py` |
| FR-010 a FR-012 | `content/ui.js`, `content/styles.css`, `content/storage.js` | `responsive_context_browser.py`, `storage.test.js` |
| FR-020 a FR-023 | `content/adapters.js`, `content/ui.js` | `browser_smoke.py`, `fixtures_browser.py` |
| FR-030 a FR-035 | `content/collectors.js`, `content/rules.js`, `content/ui.js` | `rules.test.js`, `assignment_pagination_browser.py`, `browser_smoke.py` |
| FR-036 e FR-037 | `content/assisted-grading.js`, `content/ui.js` | `assisted_grading.test.js`, `browser_smoke.py` |
| FR-038 | `content/quick-import.js` | `quick_import_browser.py` |
| FR-040 a FR-043 | `content/collectors.js`, `content/rules.js`, `content/ui.js` | `browser_smoke.py`, `communication_browser.py` |
| FR-050 a FR-055 | `content/adapters.js`, `content/collectors.js`, `content/exporters.js`, `content/ui.js` | `gradebook_browser.py`, `gradebook_pagination_browser.py`, `fixtures_browser.py` |
| FR-060 a FR-064 | `content/ui.js`, `content/main.js`, `content/storage.js` | `communication_browser.py`, `storage.test.js` |
| FR-070 e FR-071 | `content/rules.js`, `content/ui.js`, `content/storage.js` | `rules.test.js` |
| FR-080 a FR-082 | `content/storage.js`, `content/exporters.js`, `content/ui.js` | `storage.test.js`, `browser_smoke.py` |

## Criterios de aceite

| Criterio | Evidencia automatizada |
| --- | --- |
| AC-001 e AC-002 | `main.test.js`, `responsive_context_browser.py` |
| AC-003 a AC-005 | `responsive_context_browser.py` |
| AC-010 a AC-012 | `rules.test.js`, `browser_smoke.py` |
| AC-013 e AC-014 | `fixtures_browser.py`, `gradebook_browser.py` |
| AC-015 e AC-016 | `gradebook_pagination_browser.py`, `fixtures_browser.py` |
| AC-020 e AC-021 | `communication_browser.py` |
| AC-030 | `storage.test.js` |
| AC-031 | `npm test` e auditoria estatica de URLs e APIs sensiveis |

## Gate de release

O responsavel confirmou resultado satisfatorio do roteiro autenticado em
`ead.fieg.com.br` e `ead.senai.br`, com Chrome e Edge em desktop. Essa
confirmacao atende ao teste manual obrigatorio de `08-TESTING-QA.md`; o
detalhamento anonimizado esta registrado em `RELATORIO_QA_V2_8_2.md` e pode
ser complementado em `REGISTRO_VALIDACAO_MANUAL.md`.
