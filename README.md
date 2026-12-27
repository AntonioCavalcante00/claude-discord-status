# Claude no Discord

Extensão para VS Code que mostra no status do Discord o que o Claude Code está
fazendo: editando, lendo, rodando um comando ou esperando você.

> Projeto independente, sem vínculo com a Anthropic, o Discord ou a Microsoft.

## Como usar

1. Em <https://discord.com/developers/applications>, crie um aplicativo. O nome
   dele é o que aparece no status. Copie o **Application ID**.
2. Instale a extensão e clique em **Claude:** na barra inferior do VS Code.
3. Escolha **Definir Application ID do Discord**.
4. Escolha **Conectar ao Claude Code** e abra uma sessão nova do Claude.

O VS Code e o app de desktop do Discord precisam estar abertos. Testado apenas
no macOS.

## Privacidade

| Dado | Onde fica | Vai para o Discord? |
| --- | --- | --- |
| Estado (editando, lendo…) e horário de início | neste computador | sim |
| Nome do arquivo | neste computador | só se você ativar |
| Nome da pasta do projeto | neste computador | só se você ativar |
| Código, comandos, prompts e conversas | **não são guardados** | não |

- O Claude Code entrega ao hook os dados do evento, que podem incluir conteúdo.
  O hook lê esses dados na memória e grava apenas os itens acima
  (veja `src/hook.js`).
- Os registros ficam em `~/.claude-discord-status/` e são apagados quando a
  sessão termina.
- Não há servidor, conta, telemetria nem analytics. A extensão fala só com o
  app do Discord neste computador. O que você publica no status passa a ser
  tratado pelo Discord, conforme a política dele, e fica visível para quem vê
  o seu perfil.
- As animações vêm de `claudeStatus.imageBaseUrl` (por padrão, este
  repositório no GitHub): o Discord busca a imagem nesse endereço. Deixe vazio
  para não usar imagem.
- Nome de arquivo ou projeto pode revelar cliente ou pessoa. Deixe desligado em
  trabalho sigiloso ou use `claudeStatus.hiddenProjects`.

## Remover

Use **Remover hooks e apagar dados** no menu. Ao desinstalar, o VS Code também
roda essa limpeza (depois de reiniciar o editor).

## Desenvolvimento

```sh
npm test          # testes
npm run gifs      # recria as animações
npm run package   # gera o .vsix
```

## Licença

MIT
