# 2.8.3

- Em páginas de edição e configuração do Moodle, o Assistente passa a manter somente o launcher passivo e não cria painel, análise, toast ou observadores, evitando qualquer interferência com formulários e modais nativos.
- Corrigido o comportamento no modo de edição do Moodle: o painel deixa de redimensionar a página nesse estado e o importador não observa alterações de DOM fora da tela de avaliação.
- Snapshots anteriores à correção de contagem são tratados como vencidos para que a próxima abertura consulte novamente os dados da atividade.
- Corrigida a contagem de entregas e correções para priorizar os participantes da atividade e não interpretar o atributo estrutural de feedback do Moodle como comentário preenchido.
- A tabela de notas agora destaca valores iguais ou acima da média mínima em verde claro, valores abaixo em amarelo e ausência de nota em vermelho claro.
- Corrigida a extração de nomes quando o Moodle exibe as iniciais do avatar dentro do link do perfil.
- Adicionado cache local de snapshot por host e ID do curso: dados salvos são exibidos imediatamente por 15 minutos e a atualização manual continua disponível.
- Linhas da avaliação com texto real em `Comentários de feedback` passam a ser consideradas corrigidas, mesmo sem nota ou status atualizado.
- Corrigida a inicialização quando `chrome.storage.local` estiver indisponível temporariamente: a extensão mantém os dados apenas na aba até a API do navegador voltar a responder, sem interromper a análise.
- Páginas Moodle identificadas em inglês agora solicitam ao próprio ambiente a versão em português (`pt_br`), preservando a URL e os parâmetros da atividade.
- Importador de notas agora valida duplicidade, faixa de nota e campos de destino antes de preencher, mostra prévia por aluno e bloqueia todo o lote até que os erros sejam corrigidos.
- Adicionado suporte local e limitado a XLSX no importador de correção rápida, sem dependência externa ou envio de arquivo.
- O prompt de correção fornecido pelo tutor foi preservado integralmente e passou a ficar visível em Atividades > Detalhar > Preparar correção com IA.
- Extraída a responsabilidade de mensagens e telefone para `content/communications.js`, reduzindo o acoplamento da interface.
- Adicionada preparação local e bloqueada por cobertura para correção assistida por IA na tela de detalhes da atividade.
- Adicionado botão Importar na correção rápida Moodle, com prompt copiável para IA, CSV/TSV/TXT, prévia e confirmação antes de preencher os campos sem salvar.
- Painel de notas reorganizado: cabecalho compacto, resumo sem cartoes aninhados e primeiras notas visiveis sem a coluna de e-mail em largura de painel.
- Adicionado formulario anonimizado para registrar a validacao manual obrigatoria antes da release institucional.
- O launcher agora permanece disponivel em todas as paginas dos hosts Moodle autorizados; a coleta continua bloqueada fora de um curso.
- Metricas sem evidencia suficiente passam a usar `Verificar` em vez de zero.
- URLs abertas ou consultadas passam por validacao de host e protocolo.
- Acessibilidade reforcada com rotulos ARIA, foco visivel, navegacao por abas e respeito a reducao de movimento.
- Avaliacoes paginadas sao consolidadas; leitura incompleta impede a confirmacao de zero pendencias.
- A aba Curso e UC passou a exibir identificador, situacao, datas e links do inventario de cada secao.
- Fechamento automatico agora exige leitura completa do livro de notas e notas finais reconhecidas.
- Diagnostico passa a expor todos os limites globais de risco e coleta configuraveis.
- Guia e relatorio de QA atualizados para a cobertura V2.8.2 e validacao manual de release.
- Parsers passam a emitir todos os aliases documentados para secoes, linhas de avaliacao e evidencias por atividade.
- Todas as atividades persistidas passam a conter metricas e estado explicito quando a leitura individual ainda nao ocorreu.

# Versão 2.8.0

- Painel lateral com redimensionamento responsivo da página do Moodle.
- Atualização automática da análise ao abrir o assistente.
- Interface disponível apenas na página principal de um curso (`/course/view.php?id=...`).
- Modo de sobreposição em telas menores para preservar usabilidade.

# Alterações da versão 2.5.0

- Remoção do cartão de relatório de notas da aba Hoje.
- Remoção do botão Notas Excel da área de Diagnóstico.
- Concentração de todas as ações de leitura, atualização, filtro e download na aba Notas.
- A aba Hoje volta a exibir somente panorama da UC, alunos, atividades e fila de trabalho.
- Teste automatizado para impedir que o relatório de notas volte a aparecer fora da aba Notas.

# Alterações da versão 2.4.0

- Retirada da busca geral de UCs ativas da página inicial.
- Criação da aba Notas.
- Leitura independente do livro de notas do curso aberto.
- Extração de todos os itens de nota reconhecidos na tabela.
- Reconhecimento de cabeçalhos com múltiplas linhas e categorias.
- Leitura de nota máxima quando a faixa é apresentada.
- Preservação da nota zero como valor válido.
- Tratamento de campo vazio, hífen, Sem nota, Não avaliado e valor `-1` como ausência de nota.
- Identificação do Total do curso sem recalcular médias.
- Classificação de média alcançada, recuperação e abaixo da faixa somente quando o total do curso é reconhecido.
- Leitura sequencial das páginas do livro de notas.
- Mesclagem de alunos e notas entre páginas.
- Identificação de filtro de grupo ativo.
- Identificação preventiva de categorias recolhidas.
- Marcação do relatório como parcial quando a cobertura não puder ser confirmada.
- Busca complementar de e-mails na página de participantes.
- Filtro por aluno, e-mail e situação final.
- Download em CSV separado por ponto e vírgula.
- Download em arquivo compatível com Excel.
- Arquivo Excel com abas Resumo e Notas.
- Ação Gerar e baixar Excel em um único clique.
- Inclusão da quantidade de itens com nota e sem nota por aluno.
- Teste automatizado de paginação com mesclagem de alunos.

# Alterações da versão 2.2.0

- Correção do falso negativo de entregas aguardando avaliação.
- Campo de nota vazio deixa de ser convertido em zero.
- Valor interno `-1` deixa de ser tratado como nota.
- Nota real igual a zero continua válida.
- Comparação entre resumo da atividade, página de avaliação e tabela por aluno.
- Pendência positiva prevalece em caso de divergência.
- Zero somente é confirmado com evidência suficiente.
- Status Correção não confirmada.
- Bloqueio da conclusão automática do checklist quando existir atividade não confirmada.

# Alterações da versão 2.1.0

- Criação do panorama geral de atividades da Unidade Curricular.
- Totalização de entregas e correções.
- Detalhamento por atividade e aluno.

# Alterações da versão 2.0.0

- Substituição do menu de atalhos por uma central operacional.
- Fila de trabalho, alunos em risco, fechamento e histórico local.

## 2.6.0

- Botão de WhatsApp na ficha de alunos com pendência.
- Mensagem automática com nome, curso, UC e pendências reconhecidas.
- Busca de telefone no perfil e cadastro local quando não localizado.
- Botão para abrir a conversa do Moodle e preencher o campo de mensagem sem envio automático.
- Registro local das mensagens preparadas.
