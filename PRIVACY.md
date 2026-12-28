# Privacy

[Português](https://github.com/AntonioCavalcante00/claude-discord-status/blob/main/PRIVACIDADE.md) | **English**

Last updated: December 28, 2026. Applies to version 0.6.0.

This document explains what the **PairCoding** extension does with your
data. It was written with Brazil's General Data Protection Law (LGPD, Law
13.709/2018) in mind.

## Summary

- Records stay on your computer. The author neither receives nor accesses them.
- Only the status goes to Discord, and you can turn it off at any time.
- Code, commands, prompts and conversations are never stored or sent.

## What data is used

| Data | Purpose | Sent to Discord? |
| --- | --- | --- |
| State (editing, running tests…) | Build the status | Yes |
| Time you started using it | Show elapsed time | Yes |
| Date and time on your computer | Choose the mascot's mood and holiday look; not stored | Only the mood and the look, unless you turn them off |
| Total time today and a short code for each project | Show the daily summary in VS Code | No |
| Time of last activity | Tell whether the session is still active | No |
| Claude Code session identifier | Tell sessions apart | No |
| File name, without its path | Show in the status | Only if you turn it on |
| Project folder name | Show in the status and hide projects | Only if you turn it on |
| Repository address, without user or password | Show the repository button | Only if you turn it on and the repository is public |
| VS Code process number | Keep two windows from publishing at once | Yes, to the local app |
| Application ID (the same for everyone) | Identify the application shown | Yes |

Claude Code hands the extension the data for each event, which may contain code,
commands or messages. It is read in memory, and only the items in the table are
written to disk. For example, the extension looks at a command to tell whether it runs
tests or uses Git, and records only that category, never the command. You can check
this in `src/hook.js`.

## Where it is kept and for how long

- **Session records:** in `~/.claude-discord-status/`. They are deleted when the
  session ends. If a session stops unexpectedly, its record may remain until you
  delete the data.
- **Usage time:** in `~/.claude-discord-status/usage.json`, with the start
  time, the last activity and the daily summary. The summary holds the date, the total
  time and a code calculated from each project folder name. The name itself is not in
  this file, but someone who guesses it could confirm the guess. The summary is replaced
  on the next day you use Claude Code; the file stays until you delete the data.
- **Hooks:** in `~/.claude/settings.json`. Before changing that file, the
  extension saves a copy next to it, `settings.json.claude-status.bak`, with the
  same contents. The copy is deleted on removal.
- **Preferences:** in your VS Code settings.

## Who the data is shared with

- **Discord:** receives the status through the app on your computer and shows it
  to anyone who can see your profile. From then on,
  [Discord's privacy policy](https://discord.com/privacy) applies.
- **GitHub, GitLab or Bitbucket:** only if you turn on the repository button. The
  extension opens the project page, without your account, to check that it is public.
  The site sees the request and your IP address.
- **GitHub:** hosts the animations. Discord fetches them from the address in
  `claudeStatus.imageBaseUrl`. Leave it empty to use no images.

The extension does not sell data, show ads or use telemetry.

## Your choices

The status starts only after you confirm the connection to Claude Code. After
that, you can:

- **stop publishing:** turn off **Discord status** in the menu;
- **disappear when idle:** turn off **Show when idle** in the menu. Otherwise, the
  status shows that VS Code is open even when Claude is not working;
- **hide your routine:** turn off **Mascot moods** in the menu. The moods can reveal that it
  is morning or late at night for you, or that you have been working for hours;
- **hide names:** keep the file and project settings off;
- **hide a project:** add its folder to `claudeStatus.hiddenProjects`;
- **see the data:** open the files in `~/.claude-discord-status/`;
- **delete everything:** in the Command Palette (Cmd+Shift+P), run
  **PairCoding: Disconnect and delete data** and
  delete the `claudeStatus` entries from your VS Code settings.

## Your rights

The LGPD grants rights such as confirmation, access, correction, deletion and
withdrawal of consent (art. 18). Because the author does not receive your data,
the author cannot look it up or delete it: you do that yourself with the options
above. For data already on Discord, contact Discord.

## Other people's data

File and folder names can identify clients, patients or colleagues. Before turning
those settings on, make sure you are allowed to share that information. At work,
follow your company's rules too.

## Questions and changes

Open an issue at
<https://github.com/AntonioCavalcante00/claude-discord-status/issues>. Issues are
public: do not include personal data, passwords or confidential code.

Changes to this document are recorded in the repository history.
