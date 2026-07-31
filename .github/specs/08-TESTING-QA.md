# 08. Estratégia de testes e QA

## 1. Pirâmide de testes

### Unitários

- parsing de número e nota;
- datas e períodos;
- detecção de curso;
- métricas de atividade;
- conflito de fontes;
- classificação de risco;
- mensagem de pendência;
- normalização de telefone;
- mesclagem de páginas do gradebook.

### Parsers com fixture

Criar HTML anonimizado para:

- Goiás: participantes, atividade, avaliação e notas;
- CTM: participantes, atividade, avaliação e notas;
- temas/versões distintas;
- tabela vazia;
- paginação;
- filtro de grupo;
- cabeçalho com rowspan/colspan;
- conteúdo carregado dinamicamente.

### Integração em navegador

- injetar content scripts;
- abrir/fechar painel;
- empurrar/restaurar página;
- atualização automática;
- abas;
- downloads;
- WhatsApp;
- rascunho Moodle;
- storage isolado.

### Teste manual em Moodle real

Obrigatório antes de release institucional.

## 2. Casos de regressão críticos

### QA-001 Campo vazio

Campo de nota vazio não pode virar zero.

### QA-002 Valor -1

`-1` não pode virar nota.

### QA-003 Nota zero

Nota real `0` deve ser preservada como corrigida.

### QA-004 Resumo zero versus linha pendente

Se resumo informa zero e uma linha informa não avaliado, deve haver pendência.

### QA-005 Leitura insuficiente

Sem tabela reconhecida, mostrar Verificar, não “nenhuma pendência”.

### QA-006 Paginação

Alunos de páginas adicionais devem ser incluídos sem duplicidade.

### QA-007 Filtro de grupo

Relatório deve ser marcado parcial.

### QA-008 Curso ausente

Painel abre, mas botão de análise fica desabilitado e explica como abrir um curso.

### QA-009 Comunicação

Mensagem é preenchida, mas nunca enviada automaticamente.

### QA-010 Responsividade

Painel desktop empurra página; mobile ocupa tela inteira; fechar restaura layout.

### QA-011 Correção assistida

Pacote local só pode ser gerado para alunos pendentes quando a tabela de avaliação tiver cobertura completa. Ele não deve conter URL de arquivo, e-mail ou conteúdo de entrega, nem iniciar requisição externa.

### QA-012 Importação de correção rápida

CSV ou XLSX válido deve preencher somente os campos da página após confirmação. Não pode acionar envio do formulário; aluno ausente, ambíguo, duplicado, sem campo de destino ou com nota fora da faixa deve bloquear todo o lote até correção. A prévia deve identificar cada linha, aluno Moodle, método de correspondência, nota, feedback e motivo de bloqueio.

### QA-013 Cache por curso

Snapshot recente deve ser carregado imediatamente apenas para o mesmo host e `courseId`. Enquanto tiver menos de 15 minutos, abrir o painel não deve iniciar outra coleta; ao vencer, a coleta automática deve ser retomada.

### QA-014 Feedback como correção

Uma linha enviada com texto real em “Comentários de feedback” deve ser contabilizada como corrigida, mesmo com status “Não avaliado”. Linha sem comentário continua pendente quando as demais evidências indicarem avaliação pendente.

### QA-015 Nome com avatar de iniciais

Quando o link de perfil contiver um avatar `.userinitials`, as iniciais não devem ser concatenadas ao nome do aluno em participantes, avaliação ou livro de notas.

### QA-016 Sinalização de nota

Na tabela de notas, valor igual ou acima da média mínima configurada deve ter fundo verde claro, valor abaixo dela deve ter fundo amarelo e ausência de nota reconhecida deve ter fundo vermelho claro. Nota `0` deve permanecer no grupo amarelo.

### QA-017 Contagem específica da atividade

Com 29 participantes na atividade, 1 entrega enviada e 1 pendência de avaliação, o panorama deve mostrar 29 esperadas, 1 entregue, 0 corrigidas, 1 para corrigir e 28 sem entrega, mesmo que o curso tenha 35 participantes. O atributo estrutural `data-title` da coluna de feedback não pode ser interpretado como comentário preenchido.

### QA-018 Modo de edição do curso

Com o modo de edição ou configuração do Moodle ativo, a extensão não pode criar painel, toast, análise ou observar mutações do DOM. Apenas o launcher passivo pode permanecer visível e a edição de seções e atividades deve continuar responsiva.

## 3. Matriz de ambientes

| Ambiente | Chrome | Edge | Desktop | Tablet | Celular |
|---|---|---|---|---|---|
| ead.fieg.com.br | obrigatório | obrigatório | obrigatório | recomendado | recomendado |
| ead.senai.br | obrigatório | obrigatório | obrigatório | recomendado | recomendado |

## 4. Dados de teste

- Usar nomes fictícios.
- Remover e-mails e telefones reais.
- Não versionar screenshots com dados pessoais.
- Fixtures devem documentar origem estrutural sem identificar usuário.

## 5. Comandos

```bash
npm run test:syntax
npm run test:unit
npm run validate:manifest
npm test
```

Quando Playwright estiver instalado:

```bash
npm run test:browser
```

## 6. Relatório de teste

Toda entrega deve informar:

- testes executados;
- resultados;
- ambientes não testados;
- riscos restantes;
- screenshots anonimizadas quando úteis.
