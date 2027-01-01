# Lingo Diary

Grow a language through daily practice: write a few sentences, get corrections you can trust, and learn from them.

Lingo Diary is a small app for a group of friends who learn **German** or **Hindi** and can help each other as native speakers. We aim for about level B1.

> **Status:** planning and first setup. There is no usable version yet.

## What the first phase does

The first phase answers one question: how good are AI corrections of our own texts, and do we enjoy reviewing them? It is a tool for collecting and checking entries, not yet a learning app.

1. **Write.** A learner writes a short diary entry on their phone. Hindi can be written in Devanagari or in Latin letters (Hinglish).
2. **Check.** An AI suggests corrections, one for each error, and names the grammar skill behind it.
3. **Review.** A native speaker opens the same entry on their own device. They mark each suggestion as right, or write one sentence about what is wrong or missing.
4. **Improve.** We download the reviewed entries and use them to improve the AI instructions.

Everyone joins with a personal invite link, without a password or account. Everyone in the group sees all entries.

## What the app should become

Once the corrections are reliable and reviewing works in daily life, the same entries become the basis for learning:

- **See your progress** for each skill, with examples from your own texts
- **Know what to practise next**, based on what you get wrong or never use
- **Practise it** with short exercises, and by rewriting your own corrected sentences
- **Practise in more ways**, such as reading news and collecting words, everyday scenarios, games and speaking

Languages are data, not code: skills, examples and special rules for a language live in their own file. A new language should not need changes to the app.

## How it is built

A React app and a small server function, both running on Cloudflare and deployed by GitHub Actions. The server function stores the entries and is the only part that talks to the AI.

The full plan is in [Specs and architecture](docs/specs-and-architecture.md).

## License

[MIT](LICENSE)
