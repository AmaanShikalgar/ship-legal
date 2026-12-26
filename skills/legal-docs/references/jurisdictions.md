# What different places require

**Last checked: 26 December 2026.** These are the places with the most to explain. For all others, and for deadlines and upcoming changes, run `scripts/rules.mjs` (see SKILL.md). Read only the sections for where the users are. Before relying on a date or threshold, confirm it at the linked official source. "We're based in X" does not limit this to X: most privacy laws follow the user.

Contents: [EU](#eu) | [UK](#uk) | [US: federal](#us-federal) | [California](#california) | [Other US states](#other-us-states) | [India](#india) | [Brazil, Canada, Australia](#brazil-canada-australia) | [Users everywhere](#users-everywhere)

## EU

GDPR has no small business exemption that matters here. It applies to an app outside the EU that offers its service to people there or tracks their behaviour.

The policy must also state (Articles 13 and 14):

- legal basis for each purpose, and which legitimate interest if used
- recipients, transfers outside the EEA and the safeguard
- retention period, or how it is decided
- the rights to access, correct, erase, restrict, object, move data, and withdraw consent
- the right to complain to a data protection authority
- whether giving the data is required, and what happens otherwise
- automated decisions with significant effects, if any
- contact details of a data protection officer, if there is one

Outside the document: reply to requests within one month; report serious breaches to the authority within 72 hours; an operator with no EU establishment may need an EU representative (Article 27). Flag that one, as small apps nearly always miss it.

The age at which a child can consent to online services is 13 to 16, depending on the country.

Businesses selling or advertising online must also show who they are: name, address, email, and any registration and VAT numbers. Countries add their own rules, such as the *Impressum* in Germany and the online complaints book (*Livro de Reclamações*) in Portugal. Look up the operator's own country.

Also: cookies (`other-docs.md`), withdrawal rights (`terms.md`), AI transparency (`other-docs.md`).
Sources: [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj), [AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj), [European Commission guidance](https://commission.europa.eu/law/law-topic/data-protection_en).

## UK

UK GDPR is close to the EU version, with its own regulator (the ICO), its own representative rule, and changes made by the Data (Use and Access) Act 2025. Since 19 June 2026 that includes a duty to give people a way to complain to the organisation itself, so the policy should say how. Most organisations that handle personal data electronically pay the ICO an annual fee, unless exempt. The Children's Code applies to services children are likely to use, and the Online Safety Act to services where users can see each other's content, even small ones. Flag both if relevant.
Source: [ICO](https://ico.org.uk/for-organisations/).

## US: federal

No general privacy law, but:

- **FTC Act**: a privacy policy that isn't true is a deceptive practice. This applies to everyone.
- **COPPA**: services aimed at children under 13, or that know they have them, need verifiable parental consent *before* collecting. The amended rule has applied in full since 22 April 2026 and adds separate consent for most disclosures to third parties, and a written retention policy that must appear in the online notice. Stop sign. [Rule](https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312).
- **CAN-SPAM**: marketing email needs an unsubscribe link that works and a postal address.
- **Subscriptions**: ROSCA requires clear terms before taking billing details, express consent, and a simple way to stop. The FTC's 2024 "click-to-cancel" rule was struck down in July 2025, and a new rulemaking began in 2026. Many states have stricter auto-renewal laws, California among them. The safe design is: cancel online, as easily as signing up.
- **HIPAA** covers healthcare providers, insurers and their contractors. Most wellness apps are outside it, but the FTC's Health Breach Notification Rule and state laws such as Washington's My Health My Data Act may apply. Stop sign.

## California

Two different laws, often confused:

- **CalOPPA** applies to any commercial site or app that collects personal information from Californians. **There is no size threshold.** The policy must be easy to find and include: the kinds of data and of third parties, how people can review or change data if they can, how changes are announced, the effective date, how the app responds to Do Not Track signals, and whether others track users across sites.
- **CCPA** applies to for-profit businesses that meet one of: annual gross revenue above 26,625,000 US dollars (28,488,750 from 1 January 2027); buying, selling or sharing the data of 100,000 or more Californian consumers or households a year; or half or more of revenue from selling or sharing data. Note that a free app with an ad pixel can reach the second one.

If CCPA applies, the policy also needs: categories collected, sources, purposes and recipients over the last 12 months; retention per category; whether data is sold or shared; the rights to know, delete, correct, opt out and limit use of sensitive data; how to use them; no discrimination for doing so; and a yearly update. Selling or sharing also requires a "Do Not Sell or Share My Personal Information" link and honouring Global Privacy Control signals.

Below the thresholds, don't claim to be covered. Offering the same rights by choice is fine.
Sources: [CPPA](https://cppa.ca.gov/regulations/), [Attorney General](https://oag.ca.gov/privacy/ccpa).

## Other US states

About 20 states have general privacy laws in force, with more starting in 2027. Most apply from 100,000 residents' data a year, some from 35,000 or fewer. Texas and Nebraska use no such number and largely exempt small businesses, though even those need consent to sell sensitive data. Most small apps are below the limits. If one isn't, state the common rights (access, correct, delete, copy, opt out of targeted ads, sale and profiling), how to use them, and **how to appeal a refusal**, which California-only templates leave out.
Tracker: [IAPP](https://iapp.org/resources/article/us-state-privacy-legislation-tracker/).

Several states also have, or are bringing in, laws that make app stores pass users' age category to apps. See `app-stores.md`.

## India

- **Now**: the IT Act rules of 2011 require a published privacy policy and a named grievance officer with contact details, who resolves complaints within a month. Apps hosting users' content are intermediaries under the IT Rules 2021, with their own published rules and faster deadlines. Those were cut on 20 February 2026: 3 hours for court or government removal orders, 2 hours for complaints about intimate images, 36 hours for removal complaints, and 7 days (was 15) for others.
- **DPDP Act 2023 and Rules 2025**: notified in November 2025, in stages. The main duties, including notice, consent, security, breach reporting and rights, start about **mid-May 2027**. Build for them now: a standalone, itemised notice in plain language with the data, the purpose, how to withdraw consent, how to use rights and how to complain to the Data Protection Board; available in English or any of the 22 scheduled languages. Withdrawing must be as easy as consenting.
- Under DPDP a child is anyone **under 18**, with verifiable parental consent needed and tracking or targeted ads to children banned, subject to exemptions.
- **Selling online**: the Consumer Protection (E-Commerce) Rules 2020 call for the legal name, address, contact and grievance officer, plus refund and cancellation terms, to be shown.

Source: [MeitY](https://www.meity.gov.in/).

## Brazil, Canada, Australia

- **Brazil (LGPD)**: close to GDPR in content. Name the person in charge of data (*encarregado*) or a contact channel, and give a Portuguese version. Source: [ANPD](https://www.gov.br/anpd/).
- **Canada (PIPEDA, and stricter Quebec Law 25)**: meaningful consent, a named accountable person, and mention of processing outside Canada. Quebec requires a French version and a named privacy officer. Source: [OPC](https://www.priv.gc.ca/en/).
- **Australia (Privacy Act)**: generally from 3 million Australian dollars of turnover, with exceptions such as health services and trading in personal data. Consumer guarantees can't be excluded, so the terms must say so. Source: [OAIC](https://www.oaic.gov.au/).

## Users everywhere

The usual case for a small app. A sensible approach:

1. Write the policy to the GDPR's level of detail. It covers most of what others ask.
2. Give everyone the core rights: see, correct, delete, export.
3. Add short sections for California (CalOPPA) and other places with a real number of users.
4. List in the review file what a document can't fix, such as an EU representative.

Never list laws as decoration. Each regional section should tell the reader something they can do.
