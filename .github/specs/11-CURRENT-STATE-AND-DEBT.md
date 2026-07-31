# 11. Estado atual e débitos técnicos

## Baseline

Versão de pacote: `2.8.3`.

## Funcionalidades presentes

- Manifest V3.
- Dois hosts autorizados.
- Launcher sempre visível.
- Painel lateral responsivo.
- Autoatualização ao abrir em curso.
- Curso/UC, atividades, alunos, notas, fechamento, histórico e diagnóstico.
- Exportação CSV/Excel compatível/JSON.
- Importação local CSV, TSV, TXT e XLSX para correção rápida, com prévia e confirmação.
- WhatsApp e Moodle com revisão humana.
- Testes unitários e testes de navegador em scripts Python.

## Débitos conhecidos

### TD-001 Testes dependentes de ambiente

Scripts Python de navegador podem exigir Playwright/Chromium e não estão totalmente integrados ao CI.

### TD-002 Seletores sem fixtures versionadas

Há testes simulados, mas faltam conjuntos de HTML reais anonimizados para os dois ambientes.

### TD-003 UI monolítica

`content/ui.js` ainda concentra renderização e detalhes de aluno/atividade. A comunicação e a leitura de telefone foram extraídas para `content/communications.js`; a separação deve continuar gradualmente, sem reescrita total e com testes de regressão.

### TD-004 Adapters no mesmo arquivo

As diferenças entre Goiás e CTM devem ser isoladas quando houver evidência de divergência.

### TD-005 Excel HTML

A exportação `.xls` é compatível com Excel, mas não é XLSX nativo. Manter transparência ou adotar biblioteca aprovada futuramente.

### TD-006 Limpeza de dados

Há interface para limpar dados locais por curso. Ainda falta a limpeza global com confirmação explícita.

### TD-007 Confirmação de envio

Histórico registra mensagem como preparada. Não há confirmação automática de envio, o que é intencional e deve permanecer assim até existir integração autorizada.
