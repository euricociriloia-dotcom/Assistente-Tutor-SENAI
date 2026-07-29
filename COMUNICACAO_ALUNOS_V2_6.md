# Comunicação com alunos V2.6

A ficha do aluno exibe os botões de comunicação quando existe pendência acadêmica ou classificação diferente de Regular.

## WhatsApp

A extensão tenta localizar o telefone no perfil visível do Moodle. Quando não encontra, solicita DDD e número e armazena o telefone somente no navegador. A mensagem inclui o primeiro nome, curso, UC e pendências reconhecidas. O WhatsApp é aberto com o texto preparado, mas o tutor confirma o envio.

## Mensagem do Moodle

A extensão abre a conversa do aluno em `/message/index.php?id=ID_DO_ALUNO` e tenta preencher o campo de mensagem da página. O envio não é automático. Caso o tema ou plugin utilize outro componente de mensagens, o campo pode não ser reconhecido e deverá ser ajustado após o teste no ambiente real.

## Segurança

Nenhuma mensagem é enviada automaticamente. A extensão não coleta senha nem token e utiliza a sessão já aberta no Moodle.
