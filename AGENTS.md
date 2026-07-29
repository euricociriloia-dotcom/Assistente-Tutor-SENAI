# AGENTS.md

## Missão do repositório

Este repositório contém o **Assistente EaD SENAI**, uma extensão Manifest V3 para Chrome e Edge que apoia o trabalho do tutor nos ambientes Moodle:

- `https://ead.fieg.com.br`
- `https://ead.senai.br`

O produto deve transformar dados visíveis ao usuário autenticado em um panorama operacional de curso, UC, atividades, entregas, correções, notas, alunos em risco, comunicações e fechamento.

## Fonte de verdade

Antes de modificar código, leia nesta ordem:

1. `.github/specs/00-PRODUCT-SPEC.md`
2. `.github/specs/01-FUNCTIONAL-REQUIREMENTS.md`
3. `.github/specs/02-ARCHITECTURE.md`
4. `.github/specs/03-DATA-CONTRACTS.md`
5. `.github/specs/04-MOODLE-EXTRACTION-SPEC.md`
6. `.github/specs/05-BUSINESS-RULES.md`
7. `.github/specs/06-UI-UX-SPEC.md`
8. `.github/specs/07-SECURITY-LGPD.md`
9. `.github/specs/08-TESTING-QA.md`
10. `.github/specs/09-ACCEPTANCE-CRITERIA.md`
11. `.github/specs/project.spec.yaml`

Em caso de conflito, prevalece a ordem acima, seguida da solicitação explícita do usuário.

## Regras obrigatórias de implementação

- Não capturar, armazenar ou transmitir senha, cookie de autenticação ou token Moodle.
- Não incorporar token ou segredo no código.
- Usar somente dados que o usuário autenticado consegue acessar legitimamente.
- Não alterar notas, inscrições, permissões ou configurações do Moodle sem uma especificação futura aprovada e confirmação explícita.
- Não enviar mensagens automaticamente. WhatsApp e Moodle devem apenas abrir/preencher a mensagem para revisão humana.
- Não tratar ausência de informação como zero.
- Nota `0` é válida. Campo vazio, hífen, `-1`, “Sem nota” e “Não avaliado” significam ausência de nota.
- Uma atividade só pode ser declarada sem correções pendentes quando houver evidência suficiente. Caso contrário, mostrar **Verificar**.
- Manter dados separados por `host + courseId`.
- Sanitizar toda saída inserida no DOM.
- Evitar permissões amplas no `manifest.json`.
- Preservar compatibilidade com Chrome e Edge baseados em Chromium.
- A interface deve continuar funcional em desktop, tablet e celular.
- O botão deve permanecer visível em todas as páginas dos dois domínios suportados, salvo configuração do usuário.
- A análise acadêmica só deve executar quando um curso puder ser identificado.

## Convenções de código

- JavaScript puro, sem dependência externa em tempo de execução, salvo decisão arquitetural aprovada.
- IIFE e namespace global único `MAT`, mantendo o padrão atual enquanto não houver refatoração formal.
- Arquivos em `content/` devem ter responsabilidade única.
- Funções de parsing devem ser puras sempre que possível.
- Seletores Moodle devem possuir fallback e diagnóstico.
- Não usar `innerHTML` com dados não escapados. Utilize `MAT.utils.escapeHtml`.
- Operações de rede devem usar `fetch(..., { credentials: 'include' })`, timeout e tratamento de erro.
- Toda coleta precisa produzir origem, nível de confiança, avisos e cobertura.
- Novos campos persistidos precisam ser documentados em `.github/specs/03-DATA-CONTRACTS.md`.

## Procedimento para qualquer tarefa

1. Identifique os requisitos e critérios de aceite relacionados.
2. Faça uma inspeção do código atual antes de editar.
3. Crie ou atualize fixture/teste que reproduza o cenário.
4. Implemente a menor mudança coerente.
5. Execute todos os testes aplicáveis.
6. Faça revisão de segurança, acessibilidade e regressão.
7. Atualize documentação e changelog quando houver mudança de comportamento.
8. Relate claramente limitações e testes não executados.

## Comandos de validação

```bash
npm test
npm run test:syntax
npm run test:unit
npm run validate:manifest
```

Testes de navegador são opcionais no CI básico, mas obrigatórios antes de uma release quando o ambiente possuir Playwright/Chromium:

```bash
npm run test:browser
```

## Definition of Done resumida

Uma tarefa só está concluída quando:

- atende aos critérios de aceite;
- não cria falso zero ou falso “sem pendência”;
- possui teste de regressão;
- não amplia permissões sem justificativa;
- não quebra relatório de notas, atividades, alunos ou comunicação;
- apresenta diagnóstico quando a leitura não é confiável;
- passa nos comandos de validação aplicáveis;
- deixa documentação atualizada.
