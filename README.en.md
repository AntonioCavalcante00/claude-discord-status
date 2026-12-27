# Claude no Discord

[Português](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/README.md) | **English**

[![Release](https://img.shields.io/github/v/release/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/releases)
[![Last commit](https://img.shields.io/github/last-commit/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/commits/main)
[![Commits since latest release](https://img.shields.io/github/commits-since/AntonioCavalcante00/claude-discord-status/latest)](https://github.com/AntonioCavalcante00/claude-discord-status/commits/main)
[![Open issues](https://img.shields.io/github/issues/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/issues)
[![Closed issues](https://img.shields.io/github/issues-closed/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/issues?q=is%3Aissue+is%3Aclosed)
[![License](https://img.shields.io/github/license/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/LICENSE)

A VS Code extension that shows what Claude Code is doing in your Discord status:
thinking, editing, reading, running a command or waiting for you.
("Claude no Discord" is Portuguese for "Claude on Discord".)

> Independent project, not affiliated with Anthropic, Discord or Microsoft.

## What appears on Discord

| Animation | When | Text |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/thinking.gif" width="72" alt="Mascot thinking"> | Thinking | Claude is thinking |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/typing.gif" width="72" alt="Mascot typing"> | Editing | Claude is writing code |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/reading.gif" width="72" alt="Mascot reading"> | Reading or searching | Claude is analyzing the code |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/terminal.gif" width="72" alt="Mascot at a terminal"> | Using the terminal | Claude is running a command |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/waiting.gif" width="72" alt="Mascot waiting"> | Waiting for you | Claude is waiting for a reply |

The status also shows how long the session has been open. File and project names
appear only if you turn them on.

## Requirements

- VS Code 1.85 or later, with Claude Code.
- The Discord desktop app, running. Discord in the browser does not work.
- macOS. The extension has not been tested on Windows or Linux yet.

## Getting started

1. Download the `.vsix` from the [latest release](https://github.com/AntonioCavalcante00/claude-discord-status/releases/latest).
2. With the Discord app open, go to **Extensions > … > Install from VSIX** in VS
   Code and choose the file.
3. Click **Connect** in the message that appears.
4. Start a new Claude Code session.

That's it: the status shows up by itself. You don't need to create a Discord
application or log in. If you closed the message, click **Claude:** in the status
bar and choose **Connect to Claude Code**.

## Settings

| Setting | Default | What it does |
| --- | --- | --- |
| `claudeStatus.enabled` | on | Publishes the status to Discord |
| `claudeStatus.language` | `auto` | Language: `auto` (same as VS Code), `pt` or `en` |
| `claudeStatus.showFileName` | off | Shows the file name |
| `claudeStatus.showProjectName` | off | Shows the project folder name |
| `claudeStatus.hiddenProjects` | empty | Project folders that never appear |
| `claudeStatus.imageBaseUrl` | this repository | Address of the animations; empty turns images off |

## Troubleshooting

| Status bar | What to do |
| --- | --- |
| not connected | Choose **Connect to Claude Code** in the menu |
| looking for Discord | Open the Discord desktop app |
| idle | Start a new Claude Code session and send a message |

## Privacy

Your code, commands, prompts and conversations are **never stored or sent**.
The author receives no data: there is no server, account or telemetry.

File and project names can reveal a client or a person. Keep those settings off
for confidential work.

See [PRIVACY.md](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/PRIVACY.md)
for details.

## Uninstalling

Choose **Remove hooks and delete data** in the menu before uninstalling. VS Code
also runs this cleanup after the extension is uninstalled, once you restart the
editor.

## Development

```sh
npm test          # tests
npm run gifs      # rebuild the animations
npm run package   # build the .vsix
```

## Contributing

Bug reports, ideas and code are welcome. Testing on Windows and Linux helps a lot.
Start with the
[contributing guide](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/CONTRIBUTING.en.md).

## License and credits

Copyright (C) 2026 Antonio Cavalcante
([AntonioCavalcante00](https://github.com/AntonioCavalcante00)).

This program is free software under the
[GNU GPL](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/LICENSE),
version 3 or, at your option, any later version. The license also covers the
animations. In short:

- **You may** use, study, modify and redistribute it, even for a fee.
- **If you distribute** a copy or a modified version, keep the copyright notices,
  state what you changed, use the same license and offer the source code.
- **There is no warranty:** the program is provided as is.

This summary does not replace the license text, which is what applies.

If you publish your own version, please use a different name and a different
Discord application, so that nobody confuses the projects.

Claude, Discord and Visual Studio Code are trademarks of their respective owners.
