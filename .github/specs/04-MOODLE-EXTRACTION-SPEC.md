# 04. Especificação de extração Moodle

## 1. Premissas

- O Moodle pode variar por versão, tema, idioma, plugin e permissão.
- Seletores devem ser tolerantes e testados com fixtures reais anonimizadas.
- Uma tabela não deve ser escolhida apenas pela classe CSS. Use pontuação por cabeçalhos, links de perfil e contexto.
- O parser deve registrar por que escolheu determinada tabela.

## 2. Páginas e objetivos

| Página | URL típica | Dados |
|---|---|---|
| Curso | `/course/view.php?id=<courseId>` | nome, seções, recursos, tarefas, datas |
| Participantes | `/user/index.php?id=<courseId>` | aluno, e-mail, papel, último acesso |
| Atividade | `/mod/assign/view.php?id=<cmid>` | resumo, prazo, participantes, entregas, pendências |
| Avaliação | `/mod/assign/view.php?id=<cmid>&action=grading` | linhas por aluno, entrega, arquivo, nota, status |
| Livro de notas | `/grade/report/grader/index.php?id=<courseId>` | itens e notas por aluno |
| Perfil | `/user/profile.php?id=<userId>` ou `/user/view.php` | telefone visível, quando autorizado |
| Mensagens | `/message/index.php?id=<userId>` | preenchimento de rascunho |

## 3. Curso

Ordem de evidências para `courseId`:

1. Query string `id` em páginas de curso.
2. Caminhos `/course/<id>`, `/course/view/<id>` ou equivalentes.
3. Classe `course-<id>` no `body`.
4. Atributos `data-courseid`.
5. URL canônica.
6. Link de retorno ao curso em páginas de módulo, grade, relatório ou usuário.

Não interpretar `id` de usuário, atividade ou mensagem como curso.

## 4. Seções

Seletores candidatos:

- `li.section`
- `.course-section`
- `[data-for="section"]`
- `#region-main .topics > li`

Extrair título, ID, links, datas, visibilidade e marcador de seção atual.

## 5. Participantes

Cabeçalhos equivalentes:

- Nome: `nome completo`, `nome`, `fullname`, `first name`, `sobrenome`.
- E-mail: `email`, `endereço de email`, `e-mail`.
- Papel: `papéis`, `papel`, `roles`, `role`.
- Último acesso: `último acesso ao curso`, `último acesso`, `last access`.

Excluir perfis claramente identificados como tutor, professor, editingteacher, teacher, manager ou coordenação quando a lista de alunos for construída.

Ao extrair o nome, ignorar o elemento visual de iniciais do avatar, como `.userinitials`, sem remover o texto real do perfil. O nome normalizado deve ser usado de forma consistente em participantes, avaliações e livro de notas.

## 6. Atividade e avaliação

Fontes possíveis:

1. Resumo da atividade.
2. Resumo da página de avaliação.
3. Tabela individual.
4. DOM vivo da página atual.

### Regra de precedência

Uma evidência individual de pendência prevalece sobre resumo que informa zero. Zero só é confirmado quando a cobertura de linhas é completa e não há estado desconhecido.

### Estados de entrega

Reconhecer equivalentes em português e inglês:

- enviado/submitted;
- rascunho/draft;
- não enviado/no submission;
- atrasado/overdue;
- não avaliado/not graded/needs grading;
- avaliado/graded.

## 7. Livro de notas

- Construir caminhos de cabeçalho a partir de `rowspan` e `colspan`.
- Identificar coluna de aluno por link de perfil e cabeçalhos.
- Não tratar colunas de seleção/edição como itens de nota.
- Mesclar páginas pelo ID do aluno; usar chave normalizada apenas como fallback.
- Detectar Total do curso por termos equivalentes, contexto e última categoria.
- Detectar filtro de grupo ativo.
- Detectar categoria recolhida quando possível.
- Preservar valor exibido e valor numérico separadamente.

## 8. Paginação

- Descobrir links de próxima página e/ou parâmetros de página.
- Manter conjunto de URLs visitadas.
- Limitar páginas e participantes conforme configuração.
- Marcar parcial se limite for atingido ou próxima página falhar.

## 9. Confiança

### Alta

Tabela e cabeçalhos reconhecidos, cobertura completa, sem conflito e sem limite atingido.

### Média

Dados principais reconhecidos, mas existe pequena limitação não crítica.

### Baixa

Parsing por fallback textual ou cobertura incompleta.

### Insuficiente

Não há evidência segura para afirmar o resultado.

## 10. Diagnóstico obrigatório

Cada coleta deve registrar:

- URL;
- status HTTP;
- duração;
- parser/adapter usado;
- tabela escolhida;
- cabeçalhos reconhecidos;
- linhas lidas;
- linhas desconhecidas;
- paginação;
- filtros;
- avisos;
- confiança.
