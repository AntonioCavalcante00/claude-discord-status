# Claude no Discord

Extensão para VS Code que mostra no seu status do Discord o que o Claude Code
está fazendo: pensando, editando, lendo, rodando um comando ou esperando você.

> Projeto independente, sem vínculo com a Anthropic, o Discord ou a Microsoft.

## O que aparece no Discord

| Animação | Quando | Texto |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/thinking.gif" width="72" alt="Mascote pensando"> | Pensando | Claude está pensando |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/typing.gif" width="72" alt="Mascote digitando"> | Editando | Claude está escrevendo código |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/reading.gif" width="72" alt="Mascote lendo"> | Lendo ou pesquisando | Claude está analisando o código |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/terminal.gif" width="72" alt="Mascote no terminal"> | Usando o terminal | Claude está rodando um comando |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/waiting.gif" width="72" alt="Mascote esperando"> | Esperando você | Claude está esperando resposta |

O status também mostra há quanto tempo a sessão está aberta. O nome do arquivo
e o do projeto só aparecem se você ativar.

## Requisitos

- VS Code 1.85 ou mais novo, com o Claude Code.
- App de desktop do Discord aberto. A versão do navegador não funciona.
- macOS. A extensão ainda não foi testada no Windows nem no Linux.

## Como usar

1. Em <https://discord.com/developers/applications>, crie um aplicativo. O nome
   dele é o que aparece no status. Copie o **Application ID**.
2. Instale a extensão e clique em **Claude:** na barra inferior do VS Code.
3. Escolha **Definir Application ID do Discord** e cole o número.
4. Escolha **Conectar ao Claude Code** e abra uma sessão nova do Claude.

## Configurações

| Opção | Padrão | O que faz |
| --- | --- | --- |
| `claudeStatus.enabled` | ligado | Publica o status no Discord |
| `claudeStatus.clientId` | vazio | Application ID do seu aplicativo |
| `claudeStatus.showFileName` | desligado | Mostra o nome do arquivo |
| `claudeStatus.showProjectName` | desligado | Mostra o nome da pasta do projeto |
| `claudeStatus.hiddenProjects` | vazio | Pastas de projeto que nunca aparecem |
| `claudeStatus.imageBaseUrl` | este repositório | Endereço das animações; vazio desliga a imagem |

## Se algo não funcionar

| Barra inferior | O que fazer |
| --- | --- |
| falta o Application ID | Defina o ID pelo menu |
| não conectado | Escolha **Conectar ao Claude Code** no menu |
| procurando o Discord | Abra o app de desktop do Discord |
| ocioso | Abra uma sessão nova do Claude Code e envie uma mensagem |

## Privacidade

Seu código, comandos, prompts e conversas **não são guardados nem enviados**.
O autor não recebe nenhum dado: não há servidor, conta nem telemetria.

Nomes de arquivo e projeto podem revelar um cliente ou uma pessoa. Deixe essas
opções desligadas em trabalho sigiloso.

Veja os detalhes e a LGPD em
[PRIVACIDADE.md](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/PRIVACIDADE.md).

## Remover

Use **Remover hooks e apagar dados** no menu antes de desinstalar. O VS Code
também roda essa limpeza depois da desinstalação, ao reiniciar o editor.

## Desenvolvimento

```sh
npm test          # testes
npm run gifs      # recria as animações
npm run package   # gera o .vsix
```

## Licença e créditos

Criado por **Antonio Cavalcante**
([AntonioCavalcante00](https://github.com/AntonioCavalcante00)), sob a licença
[MIT](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/LICENSE).

Você pode usar, modificar e redistribuir, inclusive comercialmente. Toda cópia
ou parte substancial do código ou das animações deve manter o aviso de direitos
autorais e o texto da licença. Remover esse aviso descumpre a licença.

Se fizer uma versão sua, pedimos que use outro nome e indique o projeto original.

Claude, Discord e Visual Studio Code são marcas de seus respectivos donos.
