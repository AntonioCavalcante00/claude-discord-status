# Contributing

[Português](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/CONTRIBUTING.pt-BR.md) | **English**

Thanks for your interest! Fixes, ideas, testing on other systems and better wording
are all welcome. You can write in Portuguese or English.

## Problems and ideas

Open an [issue](https://github.com/AntonioCavalcante00/claude-discord-status/issues)
and pick a template. Check first whether the topic already exists. Issues are
public: do not include passwords, confidential code or client names.

For a large change, open an issue before you start coding, so we can agree on the
approach and nobody's work is wasted.

## Setting up

You need Node.js 22 or later. There are no dependencies to install.

```sh
git clone https://github.com/AntonioCavalcante00/claude-discord-status.git
cd claude-discord-status
npm test
npm run package
code --install-extension paircoding-0.4.0.vsix --force
```

Then reload the VS Code window.

## Layout

| Path | What it does |
| --- | --- |
| `src/extension.js` | Entry point: menu, status bar and status updates |
| `src/hook.js` | Receives Claude Code events and records the state |
| `src/setup.js` | Installs and removes the hooks |
| `src/activity.js` | Picks the session and builds the text |
| `src/discord.js` | Talks to the Discord app |
| `src/repository.js` | Checks that a repository is public |
| `src/i18n.js` | Texts in every language |
| `src/paths.js` | Paths of the files used |
| `src/uninstall.js` | Cleanup on uninstall |
| `media/` | Animations |
| `scripts/` | Builds the animations |
| `test/` | Tests |

## Sending a change

1. Fork the repository and create a branch.
2. Keep the change small and about one thing.
3. Add a test when you change behavior.
4. If you change a text, update every language in `src/i18n.js`. Corrections from
   native speakers and new languages are welcome.
5. Run `npm test` and open the pull request.

## Project rules

- **Privacy first:** never store or send code, commands, prompts, conversations or
  full paths. Names stay off by default.
- **No telemetry** and no servers.
- **No new dependencies** without a good reason.
- **The hook must not get in Claude Code's way:** it has to be fast and fail
  silently.
- **No logos or mascots from other companies.**

## License and authorship

By sending a contribution, you agree to license it under the GPL-3.0 or later, the
same license as the project. You keep your copyright.

Send only what you created or have permission to share. If you use something from
another project, state its source and license, which must be compatible with the
GPL-3.0. If you used AI, review and test the result: whoever sends it is
responsible for it.

## Conduct

Treat everyone with respect. Insults, harassment, discrimination and exposing
personal data are not accepted. The maintainer may edit or remove content and block
anyone who breaks this rule.
