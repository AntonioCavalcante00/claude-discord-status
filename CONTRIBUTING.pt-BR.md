# Como contribuir

**Português** | [English](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/CONTRIBUTING.md)

Obrigado pelo interesse! Correções, ideias, testes em outros sistemas e melhorias
nos textos são bem-vindos.

## Problemas e ideias

Abra uma [issue](https://github.com/AntonioCavalcante00/claude-discord-status/issues)
e escolha o modelo. Veja antes se o assunto já existe. As issues são públicas:
não inclua senhas, código sigiloso ou nomes de clientes.

Para uma mudança grande, abra uma issue antes de programar. Assim combinamos o
caminho e ninguém perde trabalho.

## Preparar o projeto

Você precisa do Node.js 22 ou mais novo. Não há dependências para instalar.

```sh
git clone https://github.com/AntonioCavalcante00/claude-discord-status.git
cd claude-discord-status
npm test
npm run package
code --install-extension paircoding-0.4.0.vsix --force
```

Depois, recarregue a janela do VS Code.

## Organização

| Caminho | O que faz |
| --- | --- |
| `src/extension.js` | Ponto de entrada: menu, barra inferior e atualização do status |
| `src/hook.js` | Recebe os eventos do Claude Code e grava o estado |
| `src/setup.js` | Instala e remove os hooks |
| `src/activity.js` | Escolhe a sessão e monta o texto |
| `src/discord.js` | Fala com o app do Discord |
| `src/repository.js` | Confere se um repositório é público |
| `src/i18n.js` | Textos em todos os idiomas |
| `src/paths.js` | Caminhos dos arquivos usados |
| `src/uninstall.js` | Limpeza ao desinstalar |
| `media/` | Animações |
| `scripts/` | Gera as animações |
| `test/` | Testes |

## Enviar uma mudança

1. Faça um fork e crie uma branch.
2. Mantenha a mudança pequena e com um só assunto.
3. Inclua um teste quando mudar o comportamento.
4. Se mudar um texto, atualize todos os idiomas em `src/i18n.js`. Correções de
   falantes nativos e novos idiomas são bem-vindos.
5. Rode `npm test` e abra o pull request.

## Regras do projeto

- **Privacidade primeiro:** nunca guarde nem envie código, comandos, prompts,
  conversas ou caminhos completos. Nomes continuam desligados por padrão.
- **Sem telemetria** e sem servidores.
- **Sem dependências** novas, a não ser que haja um bom motivo.
- **O hook não pode atrapalhar o Claude Code:** deve ser rápido e falhar em
  silêncio.
- **Sem logos ou mascotes de outras empresas.**

## Licença e autoria

Ao enviar uma contribuição, você concorda em licenciá-la sob a GPL-3.0 ou
posterior, a mesma licença do projeto. Os direitos autorais continuam seus.

Envie apenas o que você criou ou tem permissão para compartilhar. Se usar algo de
outro projeto, indique a origem e a licença, que precisa ser compatível com a
GPL-3.0. Se usou IA, revise e teste o resultado: a responsabilidade é de quem
envia.

## Convivência

Trate todos com respeito. Ofensas, assédio, discriminação e exposição de dados
pessoais não são aceitos. O mantenedor pode editar ou remover conteúdo e bloquear
quem descumprir esta regra.
