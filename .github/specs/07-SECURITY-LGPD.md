# 07. Segurança, privacidade e LGPD

## 1. Dados tratados

Podem ser processados localmente:

- nome;
- e-mail;
- telefone visível ou informado pelo tutor;
- ID de usuário;
- último acesso;
- entregas;
- notas;
- histórico de comunicação e acompanhamento.

São dados pessoais e acadêmicos. O tratamento deve ser restrito à finalidade de acompanhamento autorizada.

## 2. Proibições

- Não coletar senha.
- Não ler ou exportar cookies.
- Não armazenar token.
- Não enviar dados a servidor externo.
- Pacotes de correção assistida devem ser gerados somente no navegador. O compartilhamento manual com uma ferramenta externa é decisão explícita do tutor e não pode ser iniciado pela extensão.
- Não usar analytics de terceiros.
- Não registrar HTML completo contendo dados pessoais em logs permanentes.
- Não incluir dados reais de alunos em fixtures ou repositório.
- Não enviar mensagem automaticamente.
- Não modificar nota automaticamente.
- Importação de correção rápida pode apenas preencher campos visíveis após prévia sem ambiguidades e confirmação explícita do tutor; a submissão do formulário Moodle é sempre manual.
- Arquivos XLSX são lidos localmente, com limite de 5 MB, de 12 MB após descompactação, 5.000 registros e 50.000 células. Arquivos que excederem esses limites devem ser recusados.

## 3. Permissões

Permissões esperadas:

```json
{
  "permissions": ["storage"],
  "host_permissions": [
    "https://ead.senai.br/*",
    "https://ead.fieg.com.br/*"
  ]
}
```

Qualquer nova permissão exige justificativa, análise de risco e atualização desta especificação.

## 4. Persistência

- Dados separados por host e curso.
- Limitar histórico a quantidade razoável.
- Incluir ação para limpar dados locais por curso e globalmente em evolução futura.
- Rascunho Moodle deve expirar rapidamente.
- Telefone informado deve ficar somente no navegador local.

## 5. Saída e DOM

- Escapar todos os textos originados do Moodle.
- Evitar interpolação não sanitizada em `innerHTML`.
- Validar URLs e permitir apenas `https` nos domínios esperados, perfil Moodle ou `wa.me`.
- Usar `noopener` em novas abas.

## 6. Rede

- HTTPS obrigatório.
- `credentials: include` somente para os dois hosts suportados.
- Timeout e cancelamento quando possível.
- Não seguir automaticamente links externos encontrados no conteúdo.

## 7. Mensagens

- Mostrar a mensagem antes do envio.
- Moodle: apenas preencher campo.
- WhatsApp: apenas abrir conversa com texto.
- Registrar como “preparada”, não “enviada”, salvo confirmação manual futura.

## 8. Diagnóstico

Diagnóstico exportado não pode conter:

- cookies;
- token;
- senha;
- conteúdo integral de mensagens privadas;
- telefone, salvo opção explícita e necessária;
- HTML bruto de perfil.

## 9. Revisão de segurança para release

- Revisar `manifest.json`.
- Buscar strings `token`, `password`, `cookie`, `Authorization`.
- Verificar URLs externas.
- Verificar uso de `innerHTML`.
- Verificar logs no console.
- Verificar dados de fixtures.
- Testar isolamento por host e curso.
