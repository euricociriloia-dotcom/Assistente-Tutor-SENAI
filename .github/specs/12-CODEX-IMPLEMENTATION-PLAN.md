# 12. Plano de implementação para Codex

## Objetivo

Evoluir a versão atual sem perder funcionalidades já validadas.

## Etapa 1. Preparar repositório

1. Ler `AGENTS.md` e specs.
2. Executar `npm test`.
3. Corrigir somente infraestrutura de teste se necessário.
4. Registrar baseline dos resultados.

## Etapa 2. Corrigir débitos de release

1. Alinhar versão em manifest, namespace, README e changelog.
2. Validar manifest.
3. Não alterar comportamento funcional.
4. Criar commit separado.

## Etapa 3. Fixtures e parsers

1. Criar diretório `tests/fixtures/`.
2. Adicionar fixtures fictícias de participantes, atividade, grading e gradebook.
3. Extrair parsing para funções testáveis quando necessário.
4. Cobrir estados desconhecidos e conflitos.

## Etapa 4. Testes de regressão

Implementar primeiro:

- resumo zero versus linha pendente;
- campo vazio versus nota zero;
- paginação do livro;
- filtro de grupo;
- curso ausente;
- storage isolado;
- mensagem sem autoenvio.

## Etapa 5. Melhorias funcionais

Para cada solicitação:

1. Relacionar FR/AC.
2. Criar fixture ou cenário que falha.
3. Implementar.
4. Rodar unitários e navegador.
5. Revisar diagnóstico.
6. Atualizar changelog.

## Estratégia de commits

- Um objetivo por commit.
- Não misturar refatoração e mudança funcional sem necessidade.
- Mensagem sugerida:

```text
feat(activities): confirm pending grading from student rows
fix(gradebook): preserve zero and empty grades
refactor(ui): split gradebook rendering without behavior change
test(adapters): add Goiás grading fixture
```

## Prompt inicial recomendado

```text
Leia AGENTS.md e .github/specs. Execute os testes existentes e produza um diagnóstico da baseline. Não altere comportamento ainda. Em seguida, corrija TD-001 e TD-002 em um commit separado, execute todas as validações e apresente o diff, os testes e riscos restantes.
```
