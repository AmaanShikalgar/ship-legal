# Business and compliance documents

For apps with business customers, and for the internal records the law may ask for. Most small consumer apps need few of these. Write one when a law, a customer or a real risk calls for it.

Contents: [Contracts](#contracts) | [Security page](#security-page) | [Accessibility statement](#accessibility-statement) | [Internal records](#internal-records) | [Working with others](#working-with-others)

## Contracts

These are signed, and the other side's lawyer will read them. Don't write them from scratch. Suggest an open standard, prepare the facts that go into it, and send the owner to a lawyer before signing. Read the licence of the template before editing its text.

| Document | What you can prepare |
|---|---|
| Service agreement (MSA, SaaS agreement) | What is sold, price, term, renewal, support, who owns the data, how to get it out, how it ends, the liability cap to discuss |
| SLA | Uptime target, how it is measured, planned maintenance, credits, how to claim |
| DPA | The annexes. See `other-docs.md` |
| NDA | Who, why, one-way or mutual, how long |

Open standards: [Common Paper](https://commonpaper.com/standards/), [Bonterms](https://bonterms.com/).

**SLA**: look at the hosting before writing a number. An app on one server, or on a free plan, can't promise 99.9% (about 43 minutes down a month). If nothing measures uptime, that comes first. "No uptime commitment" is an honest answer for an early product.

**EU business customers**: since September 2025 the Data Act gives customers of cloud services the right to switch provider with at most two months' notice and to take their data. A contract that locks them in conflicts with it.

## Security page

A public page, often what a customer wants when they ask for "your security policy". List only measures you found in the code or that the user confirmed: encryption in transit, where data is hosted, how staff access works, backups, how to report a vulnerability. No "bank-level", no certificates they don't hold. "Our host is SOC 2 certified" does not make the app so.

For reports of vulnerabilities, add `/.well-known/security.txt` with `Contact:` and `Expires:` (both required by [RFC 9116](https://www.rfc-editor.org/rfc/rfc9116)), and say on the page: how to report, what is in scope, when they will reply, and that good-faith research won't be pursued. That last one is a promise, so ask first.

## Accessibility statement

Wanted for services sold to EU consumers under the European Accessibility Act (service providers with under 10 staff and at most 2 million euros turnover are exempt), and by many public bodies. Say what standard the app aims for, what was tested and how, **known problems**, and how to report one. Don't claim WCAG conformance without a test: automated tools find only part of the problems. In the US, courts often apply the ADA to websites, and overlay widgets do not prevent claims.

## Internal records

Not published. Put them in `legal/internal/`, and warn the user if the repo is public: a breach plan or risk assessment should not be.

**Record of processing** (GDPR Article 30). A table: purpose, whose data, what data, recipients, transfers, retention, security. Nearly all of it is already in the policy and the scan. The exemption under 250 staff does not cover regular processing, so most apps need it.

**Impact assessment** (DPIA, GDPR Article 35). Before processing likely to be high risk: sensitive data at scale, systematic monitoring, decisions with serious effects, often AI on personal data or children's data. Cover: what happens and why, whether it is necessary, risks to people, what reduces them, what remains. You can draft it, but the owner has to decide whether the remaining risk is acceptable. If it stays high, the regulator must be consulted first. Templates: [CNIL](https://www.cnil.fr/en/privacy-impact-assessment-pia).

**Breach plan**. One page someone can follow at 3 a.m.:

1. Stop it: rotate keys, close access, keep the logs.
2. Write down when they became aware. The clock starts there.
3. What data, whose, how many, in which countries?
4. Deadlines: from `rules.mjs`, for those countries. Many are 72 hours, some shorter.
5. Who tells the regulator, the customers, the users. Names and contacts.
6. What to say: what happened, what data, what we did, what you can do.
7. Record it, even if it did not have to be reported.

**Retention schedule**. Each kind of data, how long, why, and what deletes it. If no job or setting deletes it, write that down as a gap.

**Legitimate interests note**. One paragraph for each purpose that relies on them: the interest, why this data is needed, why it does not outweigh the person's rights.

## Working with others

- **Contractors and co-founders**: in many countries a contractor owns the code they write until they assign it in writing. If anyone else wrote part of the app, ask whether they signed something. A gap here can block a sale or investment. Lawyer.
- **AI-generated code and images**: ownership is unsettled in many places. Don't promise customers exclusive rights to it.
- **Open source licences**: outside this skill. Say so if you notice a copyleft licence in something they sell.
