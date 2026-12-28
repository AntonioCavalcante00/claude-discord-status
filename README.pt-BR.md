# PairCoding

**Português** | [English](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/README.md)

[![Versão](https://img.shields.io/github/v/release/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/releases)
[![Último commit](https://img.shields.io/github/last-commit/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/commits/main)
[![Commits desde a última versão](https://img.shields.io/github/commits-since/AntonioCavalcante00/claude-discord-status/latest)](https://github.com/AntonioCavalcante00/claude-discord-status/commits/main)
[![Issues abertas](https://img.shields.io/github/issues/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/issues)
[![Issues resolvidas](https://img.shields.io/github/issues-closed/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/issues?q=is%3Aissue+is%3Aclosed)
[![Licença](https://img.shields.io/github/license/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/LICENSE)

Extensão para VS Code que mostra no seu status do Discord o que o Claude Code
está fazendo: pensando, editando, lendo, rodando um comando ou esperando você.

> Projeto independente, sem vínculo com a Anthropic, o Discord ou a Microsoft.

## O que aparece no Discord

| Animação | Quando | Texto |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/thinking.gif" width="72" alt="Mascote pensando"> | Pensando | Claude está pensando |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/typing.gif" width="72" alt="Mascote digitando"> | Editando | Claude está escrevendo código |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/reading.gif" width="72" alt="Mascote lendo"> | Lendo ou pesquisando no código | Claude está analisando o código |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/terminal.gif" width="72" alt="Mascote no terminal"> | Usando o terminal | Claude está rodando um comando |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/waiting.gif" width="72" alt="Mascote esperando"> | Esperando sua resposta | Claude está esperando resposta |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/web.gif" width="72" alt="Mascote com um globo"> | Pesquisando ou abrindo um site | Claude está pesquisando na web |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/testing.gif" width="72" alt="Mascote com tubos de ensaio"> | Rodando testes | Claude está rodando os testes |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/git.gif" width="72" alt="Mascote guardando um documento"> | Fazendo commit ou push | Claude está salvando no Git |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/team.gif" width="72" alt="Dois mascotes"> | Usando outros agentes | Claude está trabalhando em equipe |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/mcp.gif" width="72" alt="Mascote ligando um cabo na tomada"> | Usando ferramentas externas (MCP) | Claude está usando ferramentas MCP |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/permission.gif" width="72" alt="Mascote levantando a mão"> | Precisa da sua aprovação | Claude precisa de permissão |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/done.gif" width="72" alt="Mascote comemorando"> | Terminou de responder | Claude terminou a tarefa |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/sleeping.gif" width="72" alt="Mascote dormindo na cama"> | Ocioso, com o VS Code aberto | Claude está dormindo |

Enquanto o Claude pensa, o mascote também pode mudar de humor. Para mostrar sempre o
normal, desligue **Mascote com humor** no menu.

| Animação | Quando | Texto |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/coffee.gif" width="72" alt="Mascote tomando café"> | Das 5h às 10h | Claude está pensando com um café |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/tired.gif" width="72" alt="Mascote cansado, com a bateria fraca"> | Depois de 4 horas de uso | Claude está cansado, mas pensando |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/sleepy.gif" width="72" alt="Mascote com sono, de touca"> | Da meia-noite às 5h | Claude está pensando com sono |

Em datas comemorativas, todas as animações se enfeitam sozinhas, conforme a data do seu
computador. Para desligar, use **Datas comemorativas** no menu.

**Para todos**

| Animação | Data | Quando |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/easter/typing.gif" width="72" alt="Mascote com orelhas de coelho"> | Páscoa 🐰 | Na semana até o domingo de Páscoa |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/programmer/typing.gif" width="72" alt="Mascote de óculos"> | Dia do Programador 🤓 | 12 e 13 de setembro |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/halloween/typing.gif" width="72" alt="Mascote de chapéu de bruxa"> | Halloween 🎃 | 24 a 31 de outubro |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/christmas/typing.gif" width="72" alt="Mascote de gorro de Natal"> | Natal 🎄 | 1 a 26 de dezembro |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/newyear/typing.gif" width="72" alt="Mascote de chapéu de festa"> | Ano Novo 🎆 | 27 de dezembro a 2 de janeiro |

**Tradições locais**, conforme o idioma da extensão

| Animação | Idioma | Data | Quando |
| --- | --- | --- | --- |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/carnival/typing.gif" width="72" alt="Mascote de máscara com penas"> | 🇧🇷 Português | Carnaval 🎭 | Da sexta à Quarta-feira de Cinzas |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/junina/typing.gif" width="72" alt="Mascote de chapéu de palha"> | 🇧🇷 Português | Festa Junina 🌽 | 10 a 30 de junho |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/stpatrick/typing.gif" width="72" alt="Mascote de cartola verde"> | 🇮🇪 Inglês | Dia de São Patrício 🍀 | 15 a 17 de março |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/muertos/typing.gif" width="72" alt="Mascote com o rosto pintado de caveira"> | 🇲🇽 Espanhol | Dia dos Mortos 💀 | 1 e 2 de novembro |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/bastille/typing.gif" width="72" alt="Mascote de boina"> | 🇫🇷 Francês | Festa Nacional da França 🎇 | 13 e 14 de julho |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/oktoberfest/typing.gif" width="72" alt="Mascote de chapéu tirolês"> | 🇩🇪 Alemão | Oktoberfest 🥨 | Durante a festa em Munique |

O status também mostra há quanto tempo você está usando o Claude Code. O tempo
continua entre conversas e projetos e recomeça depois de uma pausa de uma hora. O nome do arquivo
e o do projeto só aparecem se você ativar.

## Resumo do dia

Clique em **Claude:** na barra inferior, ou passe o mouse, para ver o seu dia: por
exemplo, "Hoje: 5 h com o Claude em 3 projetos". Pausas de mais de 10 minutos não
contam. O resumo aparece só no VS Code e nunca vai para o Discord.

## Requisitos

- VS Code 1.85 ou mais novo, com o Claude Code.
- App de desktop do Discord aberto. A versão do navegador não funciona.
- macOS, Windows ou Linux. No Windows e no Linux há testes automáticos, mas ainda
  falta retorno do uso no dia a dia com o Discord.
- VS Code no mesmo computador que o Discord. SSH remoto, WSL e contêineres não são
  suportados.

## Como usar

1. Baixe o `.vsix` da [última versão](https://github.com/AntonioCavalcante00/claude-discord-status/releases/latest).
2. Com o app do Discord aberto, vá em **Extensões > … > Instalar do VSIX** no VS
   Code e escolha o arquivo.
3. Na mensagem que aparece, clique em **Conectar**.
4. Abra uma sessão nova do Claude Code.

Pronto: o status aparece sozinho. Não é preciso criar um aplicativo no Discord
nem fazer login. Se fechar a mensagem, clique em **Claude:** na barra inferior e
escolha **Conectar ao Claude Code**.

## Configurações

| Opção | Padrão | O que faz |
| --- | --- | --- |
| `claudeStatus.enabled` | ligado | Publica o status no Discord |
| `claudeStatus.language` | `auto` | Idioma: `auto` (o do VS Code), `pt`, `en`, `es`, `fr` ou `de` |
| `claudeStatus.showFileName` | desligado | Mostra o nome do arquivo |
| `claudeStatus.showProjectName` | desligado | Mostra o nome da pasta do projeto |
| `claudeStatus.showRepository` | desligado | Mostra o botão **Ver repositório**, só para repositórios públicos |
| `claudeStatus.showIdle` | ligado | Mostra o mascote dormindo quando ocioso |
| `claudeStatus.showMood` | ligado | Deixa o mascote mudar de humor enquanto pensa |
| `claudeStatus.showSeason` | ligado | Enfeita o mascote em datas comemorativas (não vale com `imageBaseUrl` próprio) |
| `claudeStatus.hiddenProjects` | vazio | Pastas de projeto que nunca aparecem |
| `claudeStatus.imageBaseUrl` | este repositório | Endereço das animações; vazio desliga a imagem |

## Se algo não funcionar

| Barra inferior | O que fazer |
| --- | --- |
| não conectado | Escolha **Conectar ao Claude Code** no menu |
| procurando o Discord | Abra o app de desktop do Discord |
| ocioso | Abra uma sessão nova do Claude Code e envie uma mensagem |

## Privacidade e uso de dados

O autor não recebe nenhum dado: não há servidor, conta nem telemetria. A extensão
envia o seu status ao **Discord**, pelo app do Discord no seu computador.

| Pergunta | Resposta |
| --- | --- |
| Quando os dados são enviados? | Automaticamente, em segundo plano, com o VS Code aberto, e só depois que você clica em **Conectar**. Desligue quando quiser em **Status no Discord**, no menu. |
| O que vai para o Discord? | O estado atual (como "Claude está pensando"), um horário de início, o número do processo do VS Code, o Application ID e o endereço da animação. Com o humor do mascote ligado, o status pode revelar que é manhã ou madrugada para você. O nome do arquivo, o da pasta do projeto e o link do repositório vão **só se você ativar**. |
| O que nunca é guardado nem enviado? | Seu código, comandos, prompts, conversas, credenciais e caminhos completos. O Claude Code entrega os dados do evento à extensão, que os lê na memória e guarda só os itens listados aqui. |
| O que fica no seu computador? | Em `~/.claude-discord-status/`: o estado, o nome do arquivo, o da pasta do projeto, o endereço do repositório, o identificador da sessão e horários. Os registros são apagados quando a sessão termina. O tempo de uso e o resumo do dia (tempo total e um código curto por projeto, sem o nome) ficam até você apagar os dados; o resumo recomeça a cada dia. |
| Quem recebe, e onde? | O Discord, empresa com sede nos Estados Unidos, que mostra o status a quem pode ver seu perfil. A [política do Discord](https://discord.com/privacy) trata de armazenamento, prazo e local. O Discord carrega as animações do GitHub. |
| Ela acessa a internet? | Só se você ligar o botão do repositório. Nesse caso, abre a página do projeto no GitHub, GitLab ou Bitbucket, sem usar sua conta, para conferir se é pública. O site vê o acesso e o seu endereço IP. |
| Os dados são anônimos? | Não. O status aparece no seu perfil do Discord. |
| O que muda no seu computador? | Depois que você clica em **Conectar**, são adicionados hooks em `~/.claude/settings.json`, com cópia de segurança. **PairCoding: Desconectar e apagar dados**, na Paleta de Comandos, remove tudo. |

Nomes de arquivo e projeto podem revelar um cliente ou uma pessoa. Deixe essas
opções desligadas em trabalho sigiloso. Mais detalhes em
[PRIVACIDADE.md](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/PRIVACIDADE.md).

## Remover

Abra a Paleta de Comandos (Cmd+Shift+P) e use
**PairCoding: Desconectar e apagar dados** antes de desinstalar. O VS Code
também roda essa limpeza depois da desinstalação, ao reiniciar o editor.

## Desenvolvimento

```sh
npm test          # testes
npm run gifs      # recria as animações
npm run package   # gera o .vsix
```

## Contribuir

Relatos de problemas, ideias e código são bem-vindos. Relatos de uso no Windows e
no Linux ajudam muito. Comece pelo
[guia de contribuição](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/CONTRIBUTING.pt-BR.md).

## Licença e créditos

Copyright (C) 2026 Antonio Cavalcante
([AntonioCavalcante00](https://github.com/AntonioCavalcante00)).

Este programa é software livre, sob a
[GNU GPL](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/LICENSE),
versão 3 ou, se você preferir, qualquer versão posterior. A licença vale também
para as animações. Em resumo:

- **Você pode** usar, estudar, modificar e redistribuir, inclusive cobrando.
- **Se distribuir** uma cópia ou versão modificada, mantenha os avisos de
  autoria, indique o que mudou, use a mesma licença e ofereça o código-fonte.
- **Não há garantia:** o programa é fornecido como está.

Este resumo não substitui o texto da licença, que é o que vale.

Se publicar uma versão sua, pedimos que use outro nome e outro aplicativo do
Discord, para ninguém confundir os projetos.

Claude, Discord e Visual Studio Code são marcas de seus respectivos donos.
