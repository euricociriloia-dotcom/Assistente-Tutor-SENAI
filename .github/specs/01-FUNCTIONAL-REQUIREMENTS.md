# 01. Requisitos funcionais

Os requisitos abaixo são normativos. Cada mudança deve citar os IDs atendidos.

## A. Extensão e contexto

### FR-001 Domínios suportados

A extensão deve carregar somente em `ead.fieg.com.br/*` e `ead.senai.br/*`.

### FR-002 Botão sempre disponível

O botão lateral deve aparecer em todas as páginas dos domínios suportados quando `showFloatingButton = true`.

### FR-003 Análise condicionada ao curso

A interface pode abrir fora de um curso, mas a coleta acadêmica deve ser desabilitada enquanto `courseId` não for reconhecido.

### FR-004 Detecção de curso

O curso deve ser detectado por múltiplas evidências: query string, caminho, classes do `body`, atributos de dados, URL canônica e links de contexto. Nenhuma evidência isolada deve introduzir curso incorreto.

### FR-005 Atualização automática

Ao abrir o painel dentro de um curso, a extensão deve carregar primeiro o snapshot local isolado por host e `courseId`, quando existir. A análise deve iniciar automaticamente somente se o snapshot estiver ausente, vencido há mais de 15 minutos ou se o tutor acionar `Atualizar análise`. A tela deve informar a data da coleta salva.

### FR-006 Idioma português

Quando uma página Moodle for carregada com idioma inglês identificado por `lang` ou classe do corpo, solicitar ao próprio Moodle a versão `pt_br` da mesma URL, preservando todos os parâmetros acadêmicos. A extensão não deve traduzir conteúdo do curso no cliente nem alterar preferências acadêmicas.

## B. Painel e navegação

### FR-010 Painel lateral

Em desktop, o painel abre à direita e reduz a área útil da página. Em telas estreitas, abre em tela inteira.

### FR-011 Abas

A interface deve conter: Hoje, Curso e UC, Alunos, Atividades, Notas, Fechamento, Histórico e Diagnóstico.

### FR-012 Persistência de preferência

Configurações globais devem persistir no navegador. Configuração da UC deve persistir por host e curso.

## C. Curso e Unidade Curricular

### FR-020 Identificação do curso

Mostrar ambiente, nome, ID, URL e data da última análise.

### FR-021 Seções do curso

Listar seções reconhecidas com nome, ID, datas, marcador atual, visibilidade e inventário de atividades.

### FR-022 Seleção da UC

Permitir selecionar a seção correspondente à UC e informar nome/data final quando necessário.

### FR-023 Inventário da UC

Mostrar total de itens, distribuição por tipo e links diretos.

## D. Atividades

### FR-030 Descoberta de tarefas

Reconhecer atividades `mod_assign` da UC selecionada e, quando necessário, do curso.

### FR-031 Panorama por atividade

Para cada atividade, apresentar:

- participantes/entregas esperadas;
- entregues;
- corrigidas;
- faltando corrigir;
- sem entrega;
- taxa de entrega;
- taxa de correção;
- status;
- confiança;
- origem;
- link de acesso.

### FR-032 Panorama geral

Somar métricas de todas as atividades válidas da UC sem contar linhas desconhecidas como zero.

### FR-033 Verificação conservadora

Quando não houver evidência suficiente de que todas as entregas foram corrigidas, mostrar “Verificar”.

### FR-034 Detalhamento por aluno

Permitir abrir cada atividade e visualizar aluno, entrega, arquivo, nota, status e incerteza.

### FR-035 Filtros

Permitir filtrar por correção pendente, entrega faltante, sem entrega, concluída e leitura não confirmada.

### FR-036 Preparação local para correção assistida

No detalhe de uma tarefa com leitura individual completa, permitir gerar uma lista CSV e uma orientação para uso manual em ferramenta de IA. A lista deve conter somente alunos pendentes identificados, situação da entrega e nomes de arquivos; não deve enviar dados, abrir serviço externo ou salvar nota.

### FR-037 Bloqueio de preparo não confiável

Não disponibilizar o pacote quando a leitura estiver parcial, não houver pendência ou algum aluno pendente não tiver identificador confiável. O motivo do bloqueio deve ser mostrado na interface.

### FR-038 Importação para correção rápida

Na rota Moodle de correção rápida de uma tarefa, disponibilizar botão Importar para CSV, TSV, TXT ou XLSX com `student_id` ou nome, nota e/ou feedback. Antes de preencher, mostrar prévia por linha, bloquear aluno ausente, ambíguo, duplicado, nota fora da faixa ou campo Moodle indisponível e exigir confirmação explícita do tutor. A extensão não pode submeter o formulário nem salvar no Moodle.

## E. Alunos

### FR-040 Lista consolidada

Consolidar participantes, entregas, correções e notas por aluno.

### FR-041 Ficha individual

Mostrar nome, e-mail, último acesso, dias sem acesso, atividades entregues, ausentes, notas, risco, motivos, recomendação e histórico de ações.

### FR-042 Classificação de risco

Classificar como Regular, Atenção, Risco alto ou Ação imediata, sempre informando os motivos.

### FR-043 Busca e filtros

Permitir pesquisar por nome/e-mail e filtrar por risco.

## F. Notas

### FR-050 Aba exclusiva

Todas as funções de relatório de notas devem ficar na aba Notas.

### FR-051 Leitura do livro de notas

Ler todos os alunos e itens visíveis, incluindo cabeçalhos em múltiplas linhas, categorias, totais e páginas adicionais.

### FR-052 Preservação de valores

Preservar a apresentação da nota e valor numérico quando reconhecido. Nota zero é válida.

### FR-053 Relatório parcial

Sinalizar relatório parcial quando houver filtro de grupo, paginação incompleta, categoria recolhida, limite atingido ou tabela não reconhecida.

### FR-054 Exportação

Disponibilizar Excel e CSV com uma linha por aluno e uma coluna por item de nota.

### FR-055 Sem recálculo acadêmico

Não recalcular média quando o Moodle apresenta um total. Classificação final usa o Total do curso reconhecido.

## G. Comunicação

### FR-060 Mensagem de pendência

Gerar texto com nome do aluno, curso, UC e pendências confirmadas.

### FR-061 WhatsApp

Abrir `wa.me` com telefone e mensagem preenchidos. Nunca enviar automaticamente.

### FR-062 Telefone

Tentar localizar telefone no perfil visível. Quando não houver, solicitar ao tutor e armazenar localmente por aluno e curso.

### FR-063 Moodle

Abrir a conversa do aluno e preencher o campo de mensagem quando o componente permitir. Nunca clicar em enviar.

### FR-064 Registro

Registrar localmente que a mensagem foi preparada, com canal, data, aluno e conteúdo.

## H. Fechamento

### FR-070 Checklist

Manter checklist por curso/UC com atividades conferidas, ausências identificadas, recuperação, notas, feedback, busca ativa e relatório final.

### FR-071 Bloqueio informacional

Não declarar fechamento completo enquanto houver correção pendente, ausência não tratada ou leitura não confirmada.

## I. Histórico e diagnóstico

### FR-080 Histórico

Registrar ações do tutor localmente, com limite de retenção configurado ou padrão seguro.

### FR-081 Diagnóstico

Mostrar páginas consultadas, falhas, avisos, fontes, cobertura, confiança e duração da coleta.

### FR-082 Exportação diagnóstica

Permitir exportar diagnóstico em JSON sem senha, cookie ou token.
