# 09. Critérios de aceite

Formato Given/When/Then para validação funcional.

## AC-001 Visibilidade global

**Dado** que o usuário está em qualquer página de um domínio suportado  
**Quando** a extensão estiver ativa e o botão habilitado  
**Então** o launcher deve aparecer.

## AC-002 Sem curso

**Dado** que não há curso identificado  
**Quando** o painel abrir  
**Então** a interface deve informar “Página inicial do Moodle”, desabilitar a análise e oferecer acesso a Meus cursos.

## AC-003 Cache e atualização ao abrir

**Dado** que um curso está identificado e há snapshot daquele mesmo host e curso com menos de 15 minutos
**Quando** o usuário abre o painel
**Então** os dados salvos aparecem imediatamente, sem nova coleta automática.

**Dado** que o snapshot está ausente ou vencido
**Quando** o usuário abre o painel
**Então** a análise começa automaticamente uma única vez e exibe progresso.

## AC-004 Painel desktop

**Dado** viewport com largura de pelo menos 900 px  
**Quando** o painel abre  
**Então** ele aparece à direita e a página reduz a área útil sem zoom e sem sobreposição principal.

## AC-005 Painel mobile

**Dado** viewport menor que 900 px  
**Quando** o painel abre  
**Então** ele ocupa toda a largura e a página não é empurrada.

## AC-005A Modo de edição

**Dado** que o modo de edição do Moodle está ativo
**Quando** o tutor abre o assistente
**Então** a extensão não deve abrir painel, coletar dados nem alterar largura ou rolagem da página Moodle.

## AC-010 Panorama de atividades

**Dado** uma UC com três atividades, 60 entregas esperadas, 42 entregues e 30 corrigidas  
**Quando** a análise termina  
**Então** deve mostrar 3 atividades, 60 esperadas, 42 entregues, 30 corrigidas, 12 para corrigir e 18 sem entrega.

## AC-011 Falso negativo bloqueado

**Dado** que o resumo informa zero para avaliar e uma linha individual está “Não avaliado”  
**Quando** a atividade é analisada  
**Então** deve mostrar ao menos uma correção pendente e registrar conflito.

## AC-012 Estado desconhecido

**Dado** que a tabela de avaliação não foi reconhecida  
**Quando** o resumo não é suficiente para confirmar zero  
**Então** a interface deve mostrar “Verificar”.

## AC-012A Comentário de feedback

**Dado** que uma entrega enviada tem texto real na coluna “Comentários de feedback”
**Quando** a atividade é analisada
**Então** a entrega deve ser contabilizada como corrigida, ainda que a nota ou o status textual não esteja disponível.

## AC-012B Contagem da atividade

**Dado** que o resumo de uma tarefa informa 29 participantes, 1 envio e 1 para avaliar, enquanto o curso possui 35 participantes
**Quando** a atividade é analisada
**Então** o panorama deve mostrar 29 esperadas, 1 entregue, 0 corrigidas, 1 para corrigir e 28 sem entrega.

## AC-013 Nota zero

**Dado** que um aluno recebeu nota 0  
**Quando** o livro de notas é lido  
**Então** a nota 0 deve ser exportada e contabilizada como célula com nota.

## AC-014 Sem nota

**Dado** um campo vazio, hífen, “Sem nota” ou `-1`  
**Quando** o livro é lido  
**Então** o valor deve permanecer vazio e não virar zero.

## AC-015 Paginação do relatório

**Dado** um livro de notas com duas páginas  
**Quando** o relatório é gerado  
**Então** todos os alunos devem ser consolidados sem duplicidade e as duas URLs devem constar na origem.

## AC-016 Relatório parcial

**Dado** filtro de grupo ativo ou paginação incompleta  
**Quando** o relatório é gerado  
**Então** deve ser marcado parcial e explicar o motivo.

## AC-020 WhatsApp

**Dado** aluno com pendência e telefone válido  
**Quando** o tutor clica em WhatsApp  
**Então** abrir `wa.me` com nome e pendência no texto, sem enviar.

## AC-021 Moodle

**Dado** aluno com ID reconhecido  
**Quando** o tutor clica em Mensagem no Moodle  
**Então** abrir a conversa e tentar preencher o texto, sem enviar.

## AC-030 Isolamento

**Dado** dois cursos ou dois hosts  
**Quando** dados são salvos  
**Então** snapshot, notas, checklist, ações e telefone não devem se misturar.

## AC-031 Segurança

**Dado** a build de release  
**Quando** o repositório é auditado  
**Então** não deve existir senha, token real, cookie exportado ou chamada a domínio não autorizado.
