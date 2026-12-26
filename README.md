# ship-legal

**Legal docs for your app that match what your code really does.**

A skill for Claude Code, Codex, Cursor and other agents that support `SKILL.md`. It reads your project, asks the few things code can't answer, and drafts your privacy policy, terms, refund policy and whatever else you need, in plain language.

Most generators ask you to tick boxes about your own app. If you built it with AI, you may not know that it records screens or sends users' names to OpenAI. This checks.

## Try it

```
make the legal docs for my app
```

You get:

- **The documents**, naming each service you use and what it receives
- **A list of what to fix in the app**, because a policy can't promise a delete button you don't have
- **Where each claim comes from**, as `file:line` or "you told me"
- **The rules for where your users are**, from a dated database of 80+ countries and territories and 25 US states
- **A check for CI** that fails when someone adds a tracker the policy doesn't mention

See a [full example](examples/crumbnote/legal), made from [this small app](skills/legal-docs/evals/launch-recipe-app/files). The app is made up, with typical problems planted in it: an endpoint leaking health notes, screen recording without consent, and a home page claiming "we never share your data with anyone". Start with its [review](examples/crumbnote/legal/LEGAL-REVIEW.md).

## Install

Any agent, using the [skills](https://github.com/vercel-labs/skills) installer:

```bash
npx skills add AmaanShikalgar/ship-legal
```

Claude Code, as a plugin:

```
/plugin marketplace add AmaanShikalgar/ship-legal
/plugin install ship-legal@ship-legal
```

By hand: copy `skills/legal-docs` into `~/.claude/skills/` (Claude Code) or `~/.agents/skills/` (Codex).

The scripts need Node.js 18 or later and nothing else.

## What it can write

Privacy policy, terms of service, refund policy, cookie policy, acceptable use, copyright (DMCA) page, AI disclosure, EULA. For business customers: subprocessor list, and preparation for a DPA, service agreement, SLA, NDA and security page. For your own records: processing record, impact assessment, breach plan, retention schedule, accessibility statement. It writes only the ones your app needs.

It also knows the App Store, Google Play, Google OAuth and payment provider rules.

## Which countries

83 countries and territories, plus Quebec and 25 US states: all of the EU, the UK, the US, and much of Asia, Latin America, the Middle East and Africa. EU, UK, US and India have the most detail. Many others have a few lines.

Every rule is marked. Either a published source supported it when it was last checked (26 December 2026), or it says `CONFIRM`, meaning nobody has verified it yet. **About four in ten still say `CONFIRM`**, mostly for smaller countries. The agent is told to check those before using them. It does not cover every law in the world, and if you have a source that settles one, [please send it](CONTRIBUTING.md).

## Use the scripts alone

```bash
# What does my app collect, and who gets it?
node skills/legal-docs/scripts/scan.mjs ../my-app

# Which rules apply to my users? (try WORLD, or --list)
node skills/legal-docs/scripts/rules.mjs --users EU,US-CA,IN --scan ../my-app

# Do my legal docs still match the code? (exit code 1 if not)
node skills/legal-docs/scripts/check.mjs ../my-app --docs ../my-app/legal
```

They run on your machine, make no network requests, change nothing, and print names of environment variables but never values. Your agent does read your code, as it always does.

## What it is not

**This is not a lawyer, and the documents are not legal advice.** They are careful first drafts. The scanner knows common services and can miss others. Laws change, and the reference files say when they were last checked.

Get a lawyer before launch if your app involves children, health, money, biometrics, dating, gambling, or decisions about people's jobs, credit or housing. The skill will tell you too.

## Contributing

The most useful contributions are services it doesn't know (one row in [`services.mjs`](skills/legal-docs/scripts/services.mjs)) and `CONFIRM` rules you can settle in [`laws.mjs`](skills/legal-docs/scripts/laws.mjs), with a link to an official source. See [CONTRIBUTING.md](CONTRIBUTING.md).

MIT licensed.
