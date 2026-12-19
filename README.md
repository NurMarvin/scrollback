# Scrollback

An unofficial Discord trivia game that looks like a Discord server. Each run is a thread where you
name things from Discord's history: client mods, plugins, removed features, bots, API details.
Rarer answers score more, and your score scrolls a history channel back toward Discord's launch in
May 2015.

Not made by, endorsed by or affiliated with Discord Inc.

## Where things are

| Path                            | Contents                                |
| ------------------------------- | --------------------------------------- |
| `src/features/game/`            | A run and the history channel           |
| `src/features/forum/`           | The list of past runs                   |
| `src/features/rules/`           | The how-to-play channel                 |
| `src/shared/bank/packs/`        | Question packs, one JSON file per topic |
| `src/shared/bank/timeline.json` | Discord history events, by date         |
| `src/shared/chat/avatars/`      | Avatars for the server's accounts       |

Every answer in a pack has its aliases, a rarity tier and a short fact.

The game has no backend. Progress and past runs are saved in the browser's `localStorage`.

## Running it

```sh
pnpm install
pnpm run dev      # start the dev server
pnpm run build    # production build into dist/
pnpm run check    # format, then lint, types, tests and unused code
```

## Contributing

Pull requests are more than welcome for new answers, prompts and packs, and for fixing wrong facts,
tiers or aliases. Edit the JSON in `src/shared/bank/packs/` and run `pnpm run check` before opening
one; the tests catch duplicate answers and prompts that give their answer away.

## License

The code and pack text are licensed under the [Open Software License 3.0](LICENSE). The logos in
`src/shared/chat/avatars/` and Discord's name and branding belong to their respective owners.
