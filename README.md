# PairCoding

[Português](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/README.pt-BR.md) | **English**

[![Release](https://img.shields.io/github/v/release/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/releases)
[![Last commit](https://img.shields.io/github/last-commit/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/commits/main)
[![Commits since latest release](https://img.shields.io/github/commits-since/AntonioCavalcante00/claude-discord-status/latest)](https://github.com/AntonioCavalcante00/claude-discord-status/commits/main)
[![Open issues](https://img.shields.io/github/issues/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/issues)
[![Closed issues](https://img.shields.io/github/issues-closed/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/issues?q=is%3Aissue+is%3Aclosed)
[![License](https://img.shields.io/github/license/AntonioCavalcante00/claude-discord-status)](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/LICENSE)

A VS Code extension that shows what Claude Code is doing in your Discord status:
thinking, editing, reading, running a command or waiting for you.

> Independent project, not affiliated with Anthropic, Discord or Microsoft.

## What appears on Discord

| Animation | When | Text |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/thinking.gif" width="72" alt="Mascot thinking"> | Thinking | Claude is thinking |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/typing.gif" width="72" alt="Mascot typing"> | Editing | Claude is writing code |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/reading.gif" width="72" alt="Mascot reading"> | Reading or searching the code | Claude is analyzing the code |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/terminal.gif" width="72" alt="Mascot at a terminal"> | Using the terminal | Claude is running a command |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/waiting.gif" width="72" alt="Mascot waiting"> | Waiting for your answer | Claude is waiting for a reply |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/web.gif" width="72" alt="Mascot with a globe"> | Searching or opening a website | Claude is searching the web |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/testing.gif" width="72" alt="Mascot with test tubes"> | Running tests | Claude is running the tests |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/git.gif" width="72" alt="Mascot filing a document"> | Committing or pushing | Claude is saving to Git |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/team.gif" width="72" alt="Two mascots"> | Using other agents | Claude is working as a team |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/mcp.gif" width="72" alt="Mascot plugging in a cable"> | Using external tools (MCP) | Claude is using MCP tools |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/permission.gif" width="72" alt="Mascot raising a hand"> | Needs your approval | Claude needs permission |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/done.gif" width="72" alt="Mascot celebrating"> | Finished replying | Claude finished the task |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/sleeping.gif" width="72" alt="Mascot asleep in bed"> | Idle, with VS Code open | Claude is sleeping |

While Claude is thinking, the mascot can also change mood. To always show the normal
one, turn off **Mascot moods** in the menu.

| Animation | When | Text |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/coffee.gif" width="72" alt="Mascot drinking coffee"> | From 5 to 10 a.m. | Claude is thinking over coffee |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/tired.gif" width="72" alt="Tired mascot with a low battery"> | After 4 hours of use | Claude is tired but still thinking |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/sleepy.gif" width="72" alt="Sleepy mascot in a nightcap"> | From midnight to 5 a.m. | Claude is thinking half asleep |

On holidays, every animation dresses up by itself, following your computer's date. To
turn this off, use **Holiday looks** in the menu.

**For everyone**

| Animation | Holiday | When |
| --- | --- | --- |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/easter/typing.gif" width="72" alt="Mascot with bunny ears"> | Easter 🐰 | The week up to Easter Sunday |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/programmer/typing.gif" width="72" alt="Mascot in glasses"> | Programmer Day 🤓 | September 12 and 13 |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/halloween/typing.gif" width="72" alt="Mascot in a witch hat"> | Halloween 🎃 | October 24 to 31 |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/christmas/typing.gif" width="72" alt="Mascot in a Santa hat"> | Christmas 🎄 | December 1 to 26 |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/newyear/typing.gif" width="72" alt="Mascot in a party hat"> | New Year 🎆 | December 27 to January 2 |

**Local traditions**, according to the extension language

| Animation | Language | Holiday | When |
| --- | --- | --- | --- |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/carnival/typing.gif" width="72" alt="Mascot in a feathered mask"> | 🇧🇷 Portuguese | Carnival 🎭 | Friday to Ash Wednesday |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/junina/typing.gif" width="72" alt="Mascot in a straw hat"> | 🇧🇷 Portuguese | Festa Junina 🌽 | June 10 to 30 |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/stpatrick/typing.gif" width="72" alt="Mascot in a green top hat"> | 🇮🇪 English | St. Patrick's Day 🍀 | March 15 to 17 |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/muertos/typing.gif" width="72" alt="Mascot in skull face paint"> | 🇲🇽 Spanish | Day of the Dead 💀 | November 1 and 2 |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/bastille/typing.gif" width="72" alt="Mascot in a beret"> | 🇫🇷 French | Bastille Day 🎇 | July 13 and 14 |
| <img src="https://raw.githubusercontent.com/AntonioCavalcante00/claude-discord-status/main/media/oktoberfest/typing.gif" width="72" alt="Mascot in a Tyrolean hat"> | 🇩🇪 German | Oktoberfest 🥨 | During the festival in Munich |

The status also shows how long you have been using Claude Code. The timer carries
on across conversations and projects, and restarts after a one-hour break. File and project names
appear only if you turn them on.

## Daily summary

Click **Claude:** in the status bar, or hover over it, to see your day: for example,
"Today: 5 h with Claude in 3 projects". Breaks longer than 10 minutes are not
counted. The summary appears only in VS Code and never goes to Discord.

## Requirements

- VS Code 1.85 or later, with Claude Code.
- The Discord desktop app, running. Discord in the browser does not work.
- macOS, Windows or Linux. Windows and Linux are covered by automated tests, but
  still need feedback from everyday use with Discord.
- VS Code running on the same computer as Discord. Remote SSH, WSL and containers
  are not supported.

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
| `claudeStatus.language` | `auto` | Language: `auto` (same as VS Code), `pt`, `en`, `es`, `fr` or `de` |
| `claudeStatus.showFileName` | off | Shows the file name |
| `claudeStatus.showProjectName` | off | Shows the project folder name |
| `claudeStatus.showRepository` | off | Shows a **View repository** button, for public repositories only |
| `claudeStatus.showIdle` | on | Shows the sleeping mascot while idle |
| `claudeStatus.showMood` | on | Lets the mascot change mood while thinking |
| `claudeStatus.showSeason` | on | Dresses up the mascot on holidays (not with a custom `imageBaseUrl`) |
| `claudeStatus.hiddenProjects` | empty | Project folders that never appear |
| `claudeStatus.imageBaseUrl` | this repository | Address of the animations; empty turns images off |

## Troubleshooting

| Status bar | What to do |
| --- | --- |
| not connected | Choose **Connect to Claude Code** in the menu |
| looking for Discord | Open the Discord desktop app |
| idle | Start a new Claude Code session and send a message |

## Privacy and data disclosure

The author receives no data: there is no server, account or telemetry. The extension
sends your status to **Discord**, through the Discord app on your computer.

| Question | Answer |
| --- | --- |
| When is data sent? | Automatically in the background while VS Code is open, and only after you click **Connect**. Turn it off anytime with **Discord status** in the menu. |
| What is sent to Discord? | The current state (such as "Claude is thinking"), a start time, the VS Code process number, the Application ID and the animation address. With mascot moods on, the status can reveal that it is morning or late at night for you. The file name, project folder name and repository link are sent **only if you turn them on**. |
| What is never stored or sent? | Your code, commands, prompts, conversations, credentials and full file paths. Claude Code passes event data to the extension, which reads it in memory and keeps only the items listed here. |
| What stays on your computer? | In `~/.claude-discord-status/`: the state, file name, project folder name, repository address, session identifier and times. Session records are deleted when the session ends. The usage timer and the daily summary (total time and a short code for each project, without its name) stay until you delete the data; the summary starts over each day. |
| Who receives it, and where? | Discord, a company based in the United States, which shows the status to people who can see your profile. [Discord's privacy policy](https://discord.com/privacy) covers storage, retention and location. Discord loads the animations from GitHub. |
| Does it access the internet? | Only if you turn on the repository button. It then opens the project page on GitHub, GitLab or Bitbucket, without your account, to check that it is public. That site sees the request and your IP address. |
| Is it anonymized? | No. The status appears on your Discord profile. |
| What does it change on your computer? | After you click **Connect**, it adds hooks to `~/.claude/settings.json`, keeping a backup. **PairCoding: Disconnect and delete data** in the Command Palette removes them. |

File and project names can reveal a client or a person. Keep those settings off for
confidential work. More details in [PRIVACY.md](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/PRIVACY.md).

## Uninstalling

Open the Command Palette (Cmd+Shift+P) and run
**PairCoding: Disconnect and delete data** before uninstalling. VS Code
also runs this cleanup after the extension is uninstalled, once you restart the
editor.

## Development

```sh
npm test          # tests
npm run gifs      # rebuild the animations
npm run package   # build the .vsix
```

## Contributing

Bug reports, ideas and code are welcome. Feedback from Windows and Linux helps a lot.
Start with the
[contributing guide](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/CONTRIBUTING.md).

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
