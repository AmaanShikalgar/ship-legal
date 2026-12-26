# Laws by type of app

**Last checked: 26 December 2026.** This tells you where to look and what to warn about. It is not a list of every rule. Names of laws are leads: confirm that one applies before telling the user it does. Dates and countries come from `scripts/rules.mjs`.

Contents: [Children](#children) | [Health](#health) | [Money](#money) | [AI](#ai) | [User content and social](#user-content-and-social) | [Marketing](#marketing) | [Subscriptions and shops](#subscriptions-and-shops) | [Marketplaces](#marketplaces) | [Hiring and work](#hiring-and-work) | [Schools](#schools) | [Tracking and location](#tracking-and-location)

## Children

Stop sign. "Not for under-13s" in the terms does not help if the design, the ads or the users say otherwise.

- Laws: COPPA (US), GDPR Article 8, the UK Children's Code, ECA Digital (Brazil), DPDP Act (India, under 18), and others.
- The age at which a parent must agree runs from 10 to 18, depending on the country.
- Several countries now set a minimum age for social media. Australia and Indonesia have rules in force, and others are planned or disputed. Check each country.
- **The sign-up matters more than the policy.** Usual design: a parent makes the account with their own email, the child gets a nickname, and nothing is collected from the child before the parent has given permission.
- **Permission must be verifiable in the US.** A tick box is not enough. The [COPPA rule](https://www.law.cornell.edu/cfr/text/16/312.5) lists methods such as a card payment that notifies the account holder, a signed form, a call with trained staff, or an ID check. Simpler methods exist when nothing is disclosed to others.
- **Two notices in the US**: one sent to the parent, and one online with the operator's name, address, phone and email. So a postal address and phone number are needed here, not optional.
- No ads or tracking, private by default, collect as little as possible, ask for age neutrally.
- Store rules for children's apps: `app-stores.md`. AI providers' age rules: `other-docs.md`, under AI disclosure. Either can block the product, so check them before writing anything.

## Health

Stop sign. HIPAA covers US providers, insurers and those working for them. Most wellness apps fall under the FTC's Health Breach Notification Rule and state laws instead. In the EU, health data needs an extra legal basis, usually explicit consent. Mood, fertility, medication and diet can all count as health data. Software that diagnoses or guides treatment may be a **medical device**, which needs approval before launch. No document fixes that.

## Money

Stop sign for lending, investing, insurance, crypto, or holding customers' money.

- Taking card payments through Stripe or similar is ordinary. The provider handles the card, but the app still has duties under the card industry's rules (PCI DSS), light if it never sees card numbers.
- Holding money for others, passing it between users, or wallets can need a licence in each country or US state. Built-in payout products from a licensed provider often avoid that. Ask a lawyer.
- Showing returns, tips or "what to buy" may be regulated advice, whatever the disclaimer says.

## AI

- **Say it is AI.** Required in the EU (AI Act, Article 50) and South Korea, and in some US states for certain bots.
- **Companion or emotional chatbots**: California and other states set extra safety duties. Stop sign when minors may use them.
- **Decisions about people** (jobs, credit, housing, insurance, education): high-risk under the EU AI Act and covered by Colorado's law from 2027. Stop sign.
- **Banned in the EU**: among others, manipulation that causes harm, social scoring, and emotion recognition at work or school, with narrow exceptions.
- **Training on users' content**: needs a legal basis and clear notice. Changing old terms quietly to allow it has drawn action from the US FTC.
- Realistic images or voices of real people: consent, labels, and a way to report.

## User content and social

- US: a registered copyright agent, for safe harbor protection. Since May 2026, services hosting user content must also remove intimate images shared without consent within 48 hours of a valid request (Take It Down Act), and explain clearly how to ask.
- EU: Digital Services Act. A contact point, clear rules, a way to report, reasons for removals. Very small companies are spared some platform duties, not all.
- UK: Online Safety Act. Written risk assessments, even for small services.
- India: IT Rules, with a grievance officer and short deadlines.
- Sexual images of children must be reported to the authorities in many countries, not just deleted. Decide who does it before launch.

## Marketing

Consent first is the safe rule for email, SMS and push in most places. The US allows email until the person opts out, but not automated texts. Every message: who sent it, and a way out that works. Fake reviews, hidden advertising and invented countdowns are illegal in the EU, UK, US and many other places. If you see invented testimonials in the code, flag them.

## Subscriptions and shops

The strictest common design: total price with tax before paying, renewal terms next to the button, a reminder before a trial ends or a yearly renewal, and cancelling online in as many steps as signing up. EU consumers have 14 days to withdraw. See `terms.md`.

Selling digital products abroad usually creates **VAT or sales tax** duties. A merchant of record (Paddle, Lemon Squeezy, the app stores) takes most of that on. With Stripe alone it stays with the owner. Tax is outside this skill, so point it out and suggest an accountant.

## Marketplaces

Apps where users sell to each other. Say in the terms who the seller is and who handles refunds. In the EU, the US and India, platforms may have to check and show who business sellers are. EU platforms report sellers' income to tax authorities (DAC7). Payouts: see [Money](#money).

## Hiring and work

Screening candidates with software triggers rules on AI, discrimination and automated decisions in the EU, New York City, Illinois, Colorado and elsewhere. Monitoring staff often needs notice, and in some countries agreement with worker representatives. Stop sign.

## Schools

Stop sign. In the US: FERPA, COPPA and many state student-privacy laws. Schools usually require their own data agreement, and ads based on student data are widely banned.

## Tracking and location

Precise location counts as sensitive in many US states. Background location needs its own prompt and a strong reason in both app stores. In the US, session recording, chat and pixels have led to wiretapping lawsuits, above all in California, so load them only after consent. Selling location data is a stop sign.
