# Stores, Google OAuth and payment providers

**Last checked: 26 December 2026.** These reviewers look at the product as well as the page, so most of this becomes entries under "Fix before launch".

## All of them

The privacy policy must be at a public address that opens without logging in, from any country. It must name the app or operator as the listing does, and match the privacy form filled in there. A PDF or a private Notion page tends to fail.

## Apple App Store

Source: [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)

- **Policy (5.1.1(i))**: linked in App Store Connect and easy to find in the app. Must say what is collected, how and why; that third parties receiving it protect it equally; and how long it is kept and how to withdraw consent or ask for deletion.
- **Account deletion (5.1.1(v))**: if people can create an account in the app, they must be able to start deleting it in the app. Deactivating isn't enough. With Sign in with Apple, revoke the token as well.
- **AI (5.1.2(i))**: say clearly where personal data goes to third parties, including AI, and get permission first. In practice, a screen before the first use that names the provider.
- **Tracking**: following people across other companies' apps needs the App Tracking Transparency prompt.
- **User content (1.2)**: filter objectionable material, let users report it and block abusers, respond in time, and publish contact details.
- **Subscriptions (3.1.2)**: say what they get for the price before they buy. Many apps are rejected here for missing links: put working links to the terms (or Apple's standard EULA) and the privacy policy both on the purchase screen and in the listing.
- Privacy labels in App Store Connect must include what SDKs collect.

**Apps for children (1.3, 5.1.4)**: no third-party ads or analytics, with narrow exceptions. Links out and purchases go behind a parental gate. Sending children's personal data to others is tightly limited, which is a problem for an AI chat where a child can type anything. Sort this out before building.

## Google Play

Sources: [User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311), [account deletion](https://support.google.com/googleplay/android-developer/answer/13327111)

- **Every app needs a policy**, even one that collects nothing. Linked in Play Console and in the app, labelled as a privacy policy, not a PDF.
- It must include: the developer and a privacy contact, the data accessed, collected, used and shared and with whom, how it is secured, and how long it is kept and deleted.
- **Account deletion** both in the app and at a web address that works without reinstalling. Freezing an account doesn't count.
- The **Data safety** form must match the policy and what SDKs do.
- **Apps for children** must follow the [Families policy](https://support.google.com/googleplay/android-developer/answer/9893335): only certified ad SDKs, no personalised ads, a neutral age screen for mixed audiences, and the app can't be just a website in a wrapper.
- Sensitive permissions (background location, contacts, SMS) need a notice in the app before the system prompt.

## Age signals from app stores

Laws in several US states make stores share a user's age category and parental consent with apps, and give developers duties. As of the date above: Texas (SB 2420) in force while an appeal continues; Alabama from January 2027; Utah from May 2027; Louisiana from July 2027. This changes often, including through court orders, so search for the current status and Apple's and Google's developer pages before advising.

## Browser extensions

The Chrome Web Store requires a policy if the extension handles user data, a stated single purpose, a reason for each permission, and a statement that use of the data meets the store's Limited Use rules.

## Google OAuth and Google APIs

To pass verification, the policy must be linked from a homepage on a verified domain and explain how the app uses, stores and shares Google user data. Apps using sensitive or restricted scopes (Gmail, Drive, Calendar) must follow the [Limited Use rules](https://developers.google.com/terms/api-services-user-data-policy) and state that they do. Those rules restrict using such data for ads or to train general AI models, so check what is sent to an AI provider.

## Payment providers

Stripe, Razorpay, Paddle and others check the site before or soon after activation. Have these public: what is sold and the price, terms, privacy policy, refund and cancellation policy, and contact details. The business name should match the account. Razorpay in particular asks for separate pages for contact and, for physical goods, shipping. Check the provider's current list.
