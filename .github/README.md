# Documentação de implementação para Codex

Esta pasta reúne a especificação funcional, técnica e de qualidade do Assistente EaD SENAI. Ela foi preparada para permitir que o Codex trabalhe no repositório com contexto persistente e critérios verificáveis.

## Leitura recomendada

- `../AGENTS.md`: instruções permanentes para o agente.
- `specs/00-PRODUCT-SPEC.md`: visão, problema, usuários e escopo.
- `specs/01-FUNCTIONAL-REQUIREMENTS.md`: requisitos funcionais numerados.
- `specs/02-ARCHITECTURE.md`: componentes e fluxo técnico.
- `specs/03-DATA-CONTRACTS.md`: objetos, campos e persistência.
- `specs/04-MOODLE-EXTRACTION-SPEC.md`: páginas, seletores e confiança.
- `specs/05-BUSINESS-RULES.md`: risco, notas, entregas e fechamento.
- `specs/06-UI-UX-SPEC.md`: painel, responsividade e acessibilidade.
- `specs/07-SECURITY-LGPD.md`: controles de segurança e privacidade.
- `specs/08-TESTING-QA.md`: estratégia de testes.
- `specs/09-ACCEPTANCE-CRITERIA.md`: cenários de aceite.
- `specs/10-ROADMAP.md`: fases de evolução.
- `specs/11-CURRENT-STATE-AND-DEBT.md`: estado atual e débitos conhecidos.
- `specs/12-CODEX-IMPLEMENTATION-PLAN.md`: sequência sugerida para implementação.
- `specs/project.spec.yaml`: contrato legível por máquina.

## Como solicitar uma tarefa ao Codex

Use o modelo `.github/prompts/TASK-PROMPT.md`. Informe:

- problema observado;
- página e ambiente Moodle;
- resultado atual;
- resultado esperado;
- evidência disponível;
- requisitos e critérios de aceite relacionados;
- testes obrigatórios.

Não peça “corrija tudo”. Prefira uma tarefa delimitada, reproduzível e verificável.
