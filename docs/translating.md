# Translating the app

Last verified against commit HEAD.

## How to add a language
1. Run `bun run i18n:new <code>` (e.g. de, ru, pt-BR) — scaffolds `messages/<code>.json` from `messages/en.json` and registers the code.
2. Translate values in `messages/<code>.json`, keeping placeholders.
3. Run `bun run i18n:check` and `bun run i18n:stats`.
4. Select the language in Settings.
5. Open a PR. No component code changes required.

## Format
JSON key-value. Placeholders `{name}`. Complex messages (plurals) use the inlang message-format array form with declarations/selectors/match.

## Never translate
Modrinth, GitHub, Discord, Git, .mrpack. Git commit messages, Discord embeds, changelogs, modrinth.index.json, logs.
