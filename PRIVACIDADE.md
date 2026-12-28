# Privacidade e LGPD

**Português** | [English](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/PRIVACY.md)

Última atualização: 28 de dezembro de 2026. Vale para a versão 0.7.0.

Este documento explica o que a extensão **PairCoding** faz com seus
dados, tendo como referência a Lei Geral de Proteção de Dados (Lei nº
13.709/2018).

## Resumo

- Os registros ficam no seu computador. O autor não recebe nem acessa nada.
- Só o status vai para o Discord, e você pode desligá-lo a qualquer momento.
- Código, comandos, prompts e conversas não são guardados nem enviados.

## Quais dados são usados

| Dado | Para quê | Vai para o Discord? |
| --- | --- | --- |
| Estado (editando, rodando testes…) | Montar o status | Sim |
| Horário de início do uso | Mostrar o tempo decorrido | Sim |
| Data e hora do seu computador | Escolher o humor e o visual do mascote; não são guardadas | Só o humor e o visual, se você não desligar |
| Tempo total de hoje e um código curto por projeto | Mostrar o resumo do dia no VS Code | Não |
| Horário da última atividade | Saber se a sessão ainda está ativa | Não |
| Identificador da sessão do Claude Code | Separar uma sessão da outra | Não |
| Nome do arquivo, sem o caminho | Mostrar no status | Só se você ativar |
| Nome da pasta do projeto | Mostrar no status e ocultar projetos | Só se você ativar |
| Endereço do repositório, sem usuário nem senha | Mostrar o botão do repositório | Só se você ativar e o repositório for público |
| Número do processo do VS Code | Evitar que duas janelas publiquem juntas | Sim, ao app local |
| Application ID (o mesmo para todos) | Identificar o aplicativo exibido | Sim |

O Claude Code entrega à extensão os dados de cada evento, que podem conter
trechos de código, comandos ou mensagens. Eles são lidos na memória, e apenas os
itens da tabela são gravados. Por exemplo, a extensão olha um
comando para saber se ele roda testes ou usa o Git, e anota só essa categoria,
nunca o comando. Você pode conferir em `src/hook.js`.

## Onde ficam e por quanto tempo

- **Registros de sessão:** em `~/.claude-discord-status/`. São apagados quando a
  sessão termina. Se ela for interrompida de forma inesperada, o registro pode
  permanecer até você apagar os dados.
- **Tempo de uso:** em `~/.claude-discord-status/usage.json`, com o horário de
  início, o da última atividade e o resumo do dia. O resumo tem a data, o tempo total e
  um código calculado a partir do nome da pasta de cada projeto. O nome não fica nesse
  arquivo, mas quem adivinhar o nome consegue confirmar o palpite. O resumo é trocado no
  próximo dia em que você usar o Claude Code; o arquivo fica até você apagar os dados.
- **Hooks:** em `~/.claude/settings.json`. Antes de alterar esse arquivo, a
  extensão cria ao lado a cópia `settings.json.claude-status.bak`, com o mesmo
  conteúdo. A cópia é apagada na remoção.
- **Preferências:** nas configurações do VS Code.

## Com quem os dados são compartilhados

- **Discord:** recebe o status pelo app instalado no seu computador e o exibe a
  quem pode ver seu perfil. A partir daí, vale a
  [política de privacidade do Discord](https://discord.com/privacy), inclusive
  sobre armazenamento fora do Brasil.
- **GitHub, GitLab ou Bitbucket:** só se você ligar o botão do repositório. A
  extensão abre a página do projeto, sem usar sua conta, para conferir se é pública.
  O site vê o acesso e o seu endereço IP.
- **GitHub:** hospeda as animações. O Discord as busca no endereço configurado
  em `claudeStatus.imageBaseUrl`. Deixe vazio para não usar imagens.

A extensão não vende dados, não exibe anúncios e não usa telemetria.

## Suas escolhas

O status só começa depois que você confirma a conexão com o Claude Code. Depois disso, você pode:

- **parar de publicar:** desligue **Status no Discord** no menu;
- **sumir quando ocioso:** desligue **Mostrar quando ocioso** no menu. Se ficar
  ligado, o status mostra que o VS Code está aberto mesmo sem o Claude trabalhar;
- **esconder sua rotina:** desligue **Mascote com humor** no menu. O humor pode revelar que é
  manhã ou madrugada para você, ou que você está trabalhando há horas;
- **esconder nomes:** deixe desligadas as opções de arquivo e projeto;
- **ocultar um projeto:** adicione a pasta em `claudeStatus.hiddenProjects`;
- **ver os dados:** abra os arquivos em `~/.claude-discord-status/`;
- **apagar tudo:** na Paleta de Comandos (Cmd+Shift+P), use
  **PairCoding: Desconectar e apagar dados** e apague as
  opções `claudeStatus` nas configurações do VS Code.

## Seus direitos na LGPD

A LGPD garante, entre outros, os direitos de confirmação, acesso, correção,
eliminação e revogação do consentimento (art. 18). Como o autor não recebe seus
dados, ele não tem como consultá-los ou apagá-los: você faz isso diretamente,
pelas opções acima. Para dados que já estão no Discord, faça o pedido ao Discord.

## Dados de outras pessoas

Nomes de arquivos e pastas podem identificar clientes, pacientes ou colegas.
Antes de ativar essas opções, confirme que você pode divulgar essa informação.
No trabalho, siga também as regras da sua empresa.

## Dúvidas e mudanças

Abra uma issue em
<https://github.com/AntonioCavalcante00/claude-discord-status/issues>. As issues
são públicas: não inclua dados pessoais, senhas ou código sigiloso.

Mudanças neste documento ficam registradas no histórico do repositório.
