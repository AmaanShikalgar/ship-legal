# Legal review: for Sam, do not publish

These are drafts, not legal advice.

## Fix before launch

1. **Anyone can read another user's dietary notes.** `app/api/suggest/route.ts` trusts the `userId` in the request. Take the user from the signed-in session instead. The schema also turns on no row level security, so check that in Supabase.
2. **The home page says "we never share your data with anyone".** Five companies receive user data. A false privacy claim is itself a violation. Delete the line (`app/page.tsx`).
3. **PostHog starts before anyone agrees**, records the screen, and has input masking switched off (`lib/analytics.ts`). EU and UK visitors must be asked first. Load it only after "Accept", with an equal "Reject", and set `maskAllInputs: true`.
4. **Dietary notes such as "diabetic" are health data.** They need explicit consent. Add an unticked box next to the field saying that the notes are sent to OpenAI. Better still, stop sending the display name, which the AI does not need.
5. **Recipes are public by default** (`supabase/schema.sql`). Make them private by default, or say so clearly when saving.
6. **No way to delete an account.** The policy offers email for now, so someone must answer it. Add a button that also removes recipes, comments, photos and the sign-in record.
7. **No way to cancel Plus in the app.** Enable Stripe's customer portal and link to it. EU rules also require an online withdrawal function since June 2026.
8. **No way to report recipes or comments** except email. Add a report link.
9. **Sign-up shows no terms or age.** Add an unticked "I am 16 or older and agree to the Terms", and a separate link to the privacy policy.
10. **The webhook does not check Stripe's signature** (`app/api/webhook/route.ts`), so anyone can make it send email.

## Still to fill in

Launch date; postal address; retention for payment records and PostHog; OpenAI's training and retention terms for your plan; Supabase region; transfer safeguards; cookie names.

Your postal address will be public. A registered or virtual office address is a common alternative to a home one.

## Where each claim comes from

| Claim | Source |
|---|---|
| What goes to OpenAI | `app/api/suggest/route.ts:8-15` |
| PostHog gets email and recordings, in the US | `lib/analytics.ts:5-12` |
| Data stored about users | `supabase/schema.sql` |
| Card details go to Stripe only | `app/api/checkout/route.ts` (Stripe-hosted page) |
| 7-day trial, 4 dollars a month | `app/api/checkout/route.ts:11`, `app/page.tsx:7` |
| Operator, email, age 16, 14-day refunds | You told me |
| 30 days' notice, 50 euro minimum, refund paid within 14 days | My suggestions. Change them if you disagree |

## Ask a lawyer about

- Are optional dietary notes, sent to an AI provider, properly covered by the consent wording? Is an impact assessment needed?
- Is the limit of liability valid for Portuguese consumers, given the allergy risk?
- With users worldwide, do you need a UK representative?

## Not confirmed

- US copyright safe harbor needs an agent registered at https://www.copyright.gov/dmca-directory/. Not done, so there is no DMCA page.
- Accept the data processing agreements offered by Supabase, OpenAI, Stripe, Resend and PostHog.
