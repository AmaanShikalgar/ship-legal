<img src="assets/logo.svg" width="120" alt="ship-legal logo: a paper boat with a section sign on its sail">

# ship-legal

![Your policy says one thing. Your code says another. A privacy policy reads "We never share your data with anyone", with "never" crossed out. The code sends it to PostHog, OpenAI and Stripe. ship-legal reads the code, then writes legal docs that match it.](assets/poster.png)

**Finds the legal problems in your app's code, then writes legal docs that match what it really does.**

A skill for Claude Code, Codex, Cursor and other agents that support `SKILL.md`. Most generators ask you to tick boxes about your own app. If you built it with AI, you may not know that it records screens or sends users' names to OpenAI. This reads the code and checks.

[What it finds](#what-it-finds) · [What it writes](#what-it-writes) · [Countries](#which-countries) · [Install](#install) · [Limits](#what-it-is-not)

## Try it

```
make the legal docs for my app
```

It reads your project, asks the few things code can't answer, and gives you:

- **The documents**, in plain language, naming each service you use and what it receives
- **A review file**, for you and not for publishing, with what to fix in the app, what you still need to fill in, and what to ask a lawyer
- **Where each claim comes from**, as `file:line` or "you told me"

It doesn't change your app unless you ask.

## What it finds

| Problem | Example |
|---|---|
| **Broken promises** | The policy says "we delete your data", but no code does |
| **Undisclosed sharing** | The app uses Google Analytics or an AI provider the policy never names |
| **Tracking without consent** | Analytics or screen recording starts before anyone agrees |
| **Deletion that doesn't delete** | The account goes, but the uploaded files stay |
| **Exposed user data** | An endpoint trusts a user ID sent by the browser, so anyone can read someone else's data |
| **Missing legal requirements** | What the law where your users are asks of the app itself, such as a way to cancel online |
| **Store and payment rules** | What Apple, Google Play, Google OAuth or your payment provider can reject you for |
| **Apps that need a lawyer first** | Children, health, lending, crypto, face recognition, gambling, dating and similar |

Each finding comes with the file, why it matters and the smallest fix. Across 21 real open source apps, we confirmed by hand that 10 had a privacy policy that left out a service the app uses.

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

## What it writes

Only the ones your app needs.

| For | Documents |
|---|---|
| **Your users** | Privacy policy, terms of service, refund policy, cookie policy, acceptable use, copyright (DMCA) page, AI disclosure, EULA, accessibility statement |
| **Business customers** | Subprocessor list, and preparation for a DPA, service agreement, SLA, NDA and security page |
| **Your own records** | Processing record, impact assessment, breach plan, retention schedule |

Already have legal pages? It tests them against the code, keeps your wording, and changes what is wrong or missing. A [script for CI](#use-the-scripts-alone) then fails the build when someone adds a tracker the policy doesn't mention.

## Which countries

83 countries and territories, plus Quebec and 25 US states: all of the EU, the UK, the US, and much of Asia, Latin America, the Middle East and Africa. EU, UK, US and India have the most detail. Many others have a few lines.

Every rule is marked. Either a published source supported it when it was last checked (26 December 2026), or it says `CONFIRM`, meaning nobody has verified it yet. **About one in ten still say `CONFIRM`**, mostly what a notice must contain in smaller countries, or which language it must be in. The agent is told to check those before using them. It does not cover every law in the world, and if you have a source that settles one, [please send it](CONTRIBUTING.md).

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

**This is not a lawyer, and the documents are not legal advice.** They are careful first drafts. The scanner knows common services and can miss others, and it can't see settings that live outside the code. A clean result does not mean you are legally safe. Laws change, and the reference files say when they were last checked.

It is not a security audit either, and it does not cover trademarks, copied content, open source licences, taxes or contracts someone sends you.

Get a lawyer before launch if your app involves children, health, money, biometrics, dating, gambling, or decisions about people's jobs, credit or housing. The skill will tell you too.

## Contributing

The most useful contributions are services it doesn't know (one row in [`services.mjs`](skills/legal-docs/scripts/services.mjs)) and `CONFIRM` rules you can settle in [`laws.mjs`](skills/legal-docs/scripts/laws.mjs), with a link to an official source. See [CONTRIBUTING.md](CONTRIBUTING.md).

MIT licensed.
