# Changelog / Versões

## 0.7.0

- Every language now has its own tradition. New looks: St. Patrick's Day in English,
  Bastille Day in French and Oktoberfest in German.
- The README lists holidays for everyone and local traditions separately.

**Português:** agora cada idioma tem a sua própria tradição. Novos visuais: Dia de São
Patrício em inglês, Festa Nacional da França em francês e Oktoberfest em alemão. O
README separa as datas de todos e as tradições locais.

## 0.6.0

- Six new holiday looks: Carnival, Easter, Festa Junina, Programmer Day, Halloween and
  Day of the Dead. They turn on by themselves on the date, with no update needed.
  Carnival and Festa Junina appear only in Portuguese, and Day of the Dead only in
  Spanish.
- The menu option is now called **Holiday looks** and covers every holiday.

**Português:** seis novos visuais: Carnaval, Páscoa, Festa Junina, Dia do Programador,
Halloween e Dia dos Mortos. Eles ligam sozinhos na data, sem precisar atualizar.
Carnaval e Festa Junina aparecem só em português, e Dia dos Mortos só em espanhol. A
opção do menu agora se chama **Datas comemorativas** e vale para todas.

## 0.5.0

- Mascot moods while Claude is thinking: coffee in the morning, tired after 4 hours of
  use and sleepy after midnight. To turn them off, use **Mascot moods** in the menu.
- Christmas look from December 1 to 26 and New Year look from December 27 to January 2,
  on every animation. To turn them off, use **Christmas and New Year look** in the menu.
- Daily summary in the menu and on the status bar, such as "Today: 5 h with Claude in 3
  projects". It appears only in VS Code and does not store project names.

**Português:** o mascote muda de humor enquanto o Claude pensa: toma café de manhã, fica
cansado depois de 4 horas de uso e com sono de madrugada. Para desligar, use **Mascote
com humor** no menu. Todas as animações ganham clima de Natal (1 a 26 de dezembro) e de
Ano Novo (27 de dezembro a 2 de janeiro); para desligar, use **Clima de Natal e Ano
Novo** no menu. Novo resumo do dia no menu e na barra inferior, como "Hoje: 5 h com
o Claude em 3 projetos". Ele aparece só no VS Code e não guarda o nome dos projetos.

## 0.4.0

- Windows and Linux support, checked by automated tests on both systems.
- New **View repository** button on the status, off by default. It works with public
  repositories on GitHub, GitLab and Bitbucket.
- New status, with its own animation, for when Claude uses MCP tools. The name of the
  tool is not stored.
- The description and README now detail which data is sent to Discord, when and why.

**Português:** suporte a Windows e Linux, com testes automáticos nos dois sistemas. A
descrição e o README agora detalham quais dados vão para o Discord,
quando e por quê. Novo botão **Ver repositório** no status, desligado por padrão, para
repositórios públicos no GitHub, GitLab e Bitbucket. Novo status, com animação, para
quando o Claude usa ferramentas MCP; o nome da ferramenta não é guardado.

## 0.3.0

- The mascot now sleeps in bed while Claude Code is idle, instead of disappearing.
  To go back to disappearing, turn off **Show when idle** in the menu.
- The timer no longer resets when you switch conversations or projects. It restarts
  only after a one-hour break.

**Português:** quando o Claude Code está ocioso, o mascote agora dorme na cama em vez
de sumir. Para voltar a sumir, desligue **Mostrar quando ocioso** no menu. O tempo também não zera mais ao trocar de
conversa ou projeto: só recomeça depois de uma pausa de uma hora.

## 0.2.0

- Six new statuses, each with its own animation: searching the web, running tests,
  saving to Git, working as a team, needs permission and finished the task.
- To recognize tests and Git, the extension looks at the command in memory and
  records only the category. The command itself is never stored.

**Português:** seis novos status, cada um com sua animação: pesquisando na web,
rodando os testes, salvando no Git, trabalhando em equipe, precisa de permissão e
terminou a tarefa. Para reconhecer testes e Git, a extensão olha o comando na memória
e anota só a categoria. O comando nunca é guardado.

## 0.1.3

- Choose the language from the menu. New: Spanish, French and German.

**Português:** escolha o idioma pelo menu. Novos: espanhol, francês e alemão.

## 0.1.2

- Simpler menu: only the everyday options. To disconnect and delete your data, use
  the Command Palette (Cmd+Shift+P).
- The extension ID is now `AntonioDev.paircoding`. If you installed an earlier
  version, uninstall it and restart VS Code before installing this one.

**Português:** menu mais simples, só com as opções do dia a dia. Para desconectar e
apagar os dados, use a Paleta de Comandos (Cmd+Shift+P). O ID da extensão agora é
`AntonioDev.paircoding`: se você tem uma versão anterior, desinstale-a e reinicie o
VS Code antes de instalar esta.

## 0.1.1

- The extension is now called **PairCoding**, and it has an icon.
- English is now the main language of the repository.
- Added the terms of service.

**Português:** a extensão agora se chama **PairCoding** e tem um ícone. O inglês
passou a ser o idioma principal do repositório, com versão em português. Incluímos
os termos de serviço.

**Install / Instalar:** download the `.vsix` below and, in VS Code, use
**Extensions > … > Install from VSIX** (**Extensões > … > Instalar do VSIX**).

## 0.1.0

Primeira versão pública.

- Mostra no Discord o que o Claude Code está fazendo, com uma animação para cada estado.
- Instalação simples: não é preciso criar um aplicativo no Discord.
- Nomes de arquivo e projeto desligados por padrão.
- Menu, mensagens e status em português e inglês.
- Testada apenas no macOS.

**English:** first public release. Shows what Claude Code is doing in your Discord
status, with one animation per state. File and project names are off by default.
Available in Portuguese and English. Tested on macOS only.

**Instalar / Install:** baixe o `.vsix` abaixo e, no VS Code, use
**Extensões > … > Instalar do VSIX** (**Extensions > … > Install from VSIX**).
