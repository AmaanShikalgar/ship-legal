# Contributing

**Add a service.** Add a row to `skills/legal-docs/scripts/services.mjs`. The fields are explained at the top. Describe what the service *usually* receives, link to its real privacy policy, and set `common: true` if its name is an everyday word.

**Confirm a rule.** This helps most, above all for a country you live in. In `skills/legal-docs/scripts/laws.mjs`, a rule starting with `?` is unverified. Check it at an official source, fix the text, remove the `?`, and put the link in your pull request. Run `node skills/legal-docs/scripts/rules.mjs --users XX` to see a country's rules.

**Correct or add law.** Short rules go in `laws.mjs`, explanations in `skills/legal-docs/references/`. Link to an official source (the law, the regulator, the store's own page), not a blog or a template site. Update a "Last checked" date only if you checked the whole file.

**Change the instructions.** Keep `SKILL.md` short, and explain why a rule exists. Three test cases are in `skills/legal-docs/evals`.

Don't paste text from other companies' legal documents or from paid templates.

Run the tests with `node --test tests/scripts.test.mjs`.
