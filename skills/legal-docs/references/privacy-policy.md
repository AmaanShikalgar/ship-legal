# Writing the privacy policy

Work through the sections in this order. Drop any that don't apply. The examples show tone and level of detail; the facts in them are made up, so don't carry them over.

## 1. Who we are

The operator's legal name, the app's name exactly as in the store listing, country, and a contact email. If an individual runs it, their name goes here: the law wants a person or company, not a brand. Add an effective date.

If the app processes data for business customers (a CRM, a form builder), say that for that data the customer decides and this policy covers only the app's own users.

## 2. The short version

Three to five bullets with what a reader would most want to know, including the uncomfortable parts: what is sent to AI, whether there are ads, whether data is sold. A summary that hides the bad news is worse than none.

## 3. What we collect

Group by where it comes from: what you give us, what is collected automatically, what we get from others (Google sign-in, payment provider). A table works well:

| What | Why | Legal basis (EU/UK) | How long |
|---|---|---|---|
| Email address | To sign you in and send receipts | Contract | Until you delete your account |
| Journal entries | To show them to you and write your weekly summary | Contract | Until you delete them |
| Pages viewed, device type | To see which features are used | Consent | 12 months |

Easy to miss: IP addresses in server logs, error reports carrying user IDs, support emails, push tokens, contents of AI prompts, metadata in uploaded photos, analytics that identify users by email, and data about other people (invited friends, contacts).

Name device permissions and what they are for. If card details go straight to the payment provider, say that the app never sees them, after checking that it is true.

## 4. Legal basis (only with EU/UK users)

Each purpose needs one:

- **Contract**: needed to provide what they signed up for. Not analytics, not marketing.
- **Consent**: non-essential cookies, most analytics and ad trackers, most marketing email. It must be as easy to withdraw as to give.
- **Legitimate interests**: security, fraud prevention, basic error logs. Say what the interest is.
- **Legal obligation**: tax and accounting records.

Health, religion, sexuality, politics, ethnicity and biometrics used to identify someone need more, usually explicit consent. That is a stop sign.

## 5. Who we share it with

Name the providers. "Trusted third parties" tells nobody anything.

| Provider | What it does for us | What it receives | Policy |
|---|---|---|---|
| Supabase | Database and sign-in | Account details, journal entries | link |
| OpenAI | Writes the weekly summary | The text of that week's entries | link |

Use the scanner's "usually receives" as a prompt, then write what this app really sends. Also cover, if true: authorities where the law requires it, and a buyer if the business is sold.

**Selling and sharing.** Under California law, "sharing" includes giving data to ad networks for cross-site advertising, and "selling" can include trading data for services. An app with Meta Pixel or AdSense should not say "we do not sell or share your data" without checking.

## 6. AI

Which feature, which provider, what is sent, whether it is used for training, how long the provider keeps it. Provider terms differ between free and paid plans and change often, so check the current terms for the plan in use. Don't write "your data is never used for training" from memory.

## 7. Cookies and similar storage

What is set, by whom, for what, for how long. Local storage counts too. Refer to the cookie policy if there is one. If there is no consent banner and there should be, that is a gap to report, not something to paper over.

## 8. Where data goes

Providers' countries, if users are elsewhere. For EU/UK data leaving the region, name the safeguard (an adequacy decision, including the EU-US Data Privacy Framework for certified companies, or standard contractual clauses). Check that the provider actually relies on it.

## 9. How long we keep it

A period, or the rule that decides it, for each kind of data. "As long as necessary" alone is not enough for the EU. Don't invent a period: if nothing in the code deletes old data, then it is kept until someone deletes it, and that is a gap. Mention backups.

## 10. Your rights

What people can do (see, correct, delete, export, object, withdraw consent), how, and how soon you reply. Describe the real route: a button if there is one, otherwise an email address someone reads. Then add only the regional parts that apply, from `jurisdictions.md`, including where to complain.

## 11. Security

One or two true and specific sentences: encrypted connections, row-level access rules, limited staff access. Only what you verified. Add that no system is perfectly secure.

## 12. Children

The minimum age, and what happens if a younger child's account is found. If the app is likely to attract children, a sentence saying "not for under-13s" does not solve it. That is a stop sign.

## 13. Changes and contact

How people will hear about significant changes, and the contact again.

## Before moving on

- Every service the scanner marked "used" is named, or ignored with a reason.
- Every row in the data table points to a file or an answer from the user.
- Nothing describes a button, banner or process that does not exist.
- Apple's privacy labels and Google's Data safety form, if any, say the same thing.
