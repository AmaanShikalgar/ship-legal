// What each place requires, for an app or website. Read by rules.mjs.
//
// This is a starting point for drafting, not a complete statement of any law.
//
// Rule text:
//   'Do X'               supported by a published source on the `checked` date. Often a law firm's or regulator's
//                        summary, not always the text of the law
//   '? Do X'             from general knowledge, not confirmed. The agent must confirm it before use
//   '[ai,kids] Do X'     only relevant when the app has one of these features (see TAGS)
//
// say     what the privacy policy, terms or notices must contain, beyond BASELINE
// act     what must be done outside the documents
// child   age below which a parent must agree, or a note
// breach  deadline to report a data breach to the regulator
// dates   [ISO date, what starts]. rules.mjs shows whether it is past or upcoming
// site    official source: the regulator or the law itself

export const CHECKED = '2026-12-26';

export const TAGS = {
  sells: 'sells to consumers', subscriptions: 'recurring billing', content: 'users post content',
  ai: 'AI features', marketing: 'marketing messages', kids: 'used by children', health: 'health data', biometrics: 'face, voice or fingerprint recognition',
  location: 'precise location', ads: 'advertising or ad tracking', cookies: 'cookies or trackers', b2b: 'business customers', social: 'social network features',
};

// The common core of modern privacy laws. A policy that covers this is most of the way there almost everywhere.
export const BASELINE = [
  'Who runs the app, with a legal name and a contact that works',
  'What personal data is collected, and from where',
  'What each kind is used for, and the legal basis where the law wants one (consent, contract, and so on)',
  'Who receives it, by name or at least by type',
  'Which countries it goes to, and what protects it there',
  'How long it is kept, or how that is decided',
  'How to see, correct and delete data, withdraw consent, and object',
  'How to complain, to the app and to the regulator',
  'Whether giving the data is required, and what happens otherwise',
  'Automated decisions with serious effects, if any',
  'Minimum age, and how children\'s data is handled',
  'Effective date, and how changes are announced',
];

const place = (code, name, d) => ({ code, name, laws: [], say: [], act: [], dates: [], child: null, breach: null, site: null, group: null, ...d });

const EU_CHILD = { AT: 14, BE: 13, BG: 14, HR: 16, CY: 14, CZ: 15, DK: 13, EE: 13, FI: 13, FR: 15, DE: 16, GR: 15, HU: 16, IE: 16, IT: 14, LV: 13, LT: 14, LU: 16, MT: 13, NL: 16, PL: 16, PT: 13, RO: 16, SK: 16, SI: 15, ES: 14, SE: 13 };
const EU_NAMES = { AT: 'Austria', BE: 'Belgium', BG: 'Bulgaria', HR: 'Croatia', CY: 'Cyprus', CZ: 'Czechia', DK: 'Denmark', EE: 'Estonia', FI: 'Finland', FR: 'France', DE: 'Germany', GR: 'Greece', HU: 'Hungary', IE: 'Ireland', IT: 'Italy', LV: 'Latvia', LT: 'Lithuania', LU: 'Luxembourg', MT: 'Malta', NL: 'Netherlands', PL: 'Poland', PT: 'Portugal', RO: 'Romania', SK: 'Slovakia', SI: 'Slovenia', ES: 'Spain', SE: 'Sweden' };
const EU_EXTRA = {
  DE: { act: ['Publish an Impressum: name, address, email, registration and VAT number, reachable from every page', 'Trackers need opt-in consent under section 25 TDDDG', '[subscriptions] Provide a cancellation button labelled "Vertr\u00e4ge hier k\u00fcndigen" or as clear, then a confirmation button (section 312k BGB)'] },
  PT: { act: ['[sells] Register with the online complaints book (livroreclamacoes.pt) and link it on the site', 'Publish name, address, email, registration numbers and tax number (NIF) under the e-commerce law (Decree-Law 7/2004, Article 10)'] },
  FR: { act: ['Publish mentions legales: publisher, address, publication director, host', '[sells] Sign up with a consumer mediator and tell customers how to reach it', '[subscriptions] A free online way to cancel, labelled "resilier votre contrat" or similar'], say: ['French is required for offers, instructions, warranty terms and similar documents for consumers. Other languages may be added'] },
  ES: { act: ['Publish an aviso legal: name, address, email, tax number, and company register details if registered (LSSI Article 10)'] },
  IT: { act: ['If the business has an Italian VAT number (partita IVA), show it on the home page'] },
  NL: { act: ['Show the registered business name, address, email and phone. If selling online, the KvK and VAT numbers too'] },
  AT: { act: ['Publish an Impressum with the operator\'s name, full street address and email. Applies to all commercial websites (ECG section 5)'] },
};

export const PLACES = [
  // ---------------------------------------------------------------- Europe
  place('EU', 'European Union (all 27 countries)', {
    laws: ['GDPR', 'ePrivacy Directive', 'AI Act', 'Digital Services Act', 'Consumer Rights Directive', 'European Accessibility Act', 'Data Act', 'Cyber Resilience Act'],
    site: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj', breach: '72 hours, unless unlikely to put people at risk', child: 'Under 13 to 16, depending on the country',
    say: [
      'Legal basis for each purpose, and the interest relied on where it is legitimate interests',
      'Transfers outside the EEA and the safeguard used',
      'All GDPR rights: access, correct, erase, restrict, object, move data, withdraw consent',
      'The right to complain to a data protection authority',
      '[sells] The 14-day right to withdraw, how to use it, and its exceptions for digital content',
      '[content] What is not allowed, how to report it, how moderation works, how to appeal, and a contact point (Digital Services Act)',
      '[b2b] For cloud services: the right to switch provider with at most two months\' notice, and to get data out and deleted (Data Act)',
    ],
    act: [
      '[cookies,ads] Ask before setting non-essential cookies or trackers. Reject must be as easy as accept',
      'With no office in the EU, appoint an EU representative (Article 27) unless processing is only occasional and low risk',
      'Have a data processing contract with every provider that handles personal data (Article 28), and keep a record of processing (Article 30). The exemption under 250 staff does not cover regular processing, so most apps need the record',
      '[sells] Since 19 June 2026: an online withdrawal function wherever the withdrawal right applies',
      '[sells] The order button must say that ordering means paying',
      '[ai] Tell people they are talking to an AI, unless obvious, and label deepfakes (AI Act, Article 50)',
      '[sells] Make the shop accessible and explain how (European Accessibility Act). Service providers with under 10 staff and at most 2 million euros turnover are exempt',
      '[health,biometrics] Explicit consent is the usual basis (Article 9). At large scale, do an impact assessment first (Article 35)',
      'Software products made available in the EU: report actively exploited vulnerabilities and severe security incidents, with an early warning within 24 hours and a full notice within 72 (Cyber Resilience Act, since 11 September 2026). Check whether the app counts as a product with digital elements',
    ],
    dates: [['2025-06-28', 'European Accessibility Act applies'], ['2025-09-12', 'Data Act applies'], ['2026-06-19', 'Online withdrawal function required'], ['2026-08-02', 'AI Act transparency rules apply'], ['2026-09-11', 'Cyber Resilience Act reporting duties start'], ['2026-12-02', 'AI Act: machine-readable marking also applies to generative systems launched before August 2026'], ['2027-12-11', 'Cyber Resilience Act applies in full']],
    note: 'The Digital Omnibus would change cookie and GDPR rules. As of the check date it was not law, so the current rules apply.',
  }),
  ...Object.keys(EU_NAMES).map((c) => place(c, EU_NAMES[c], {
    group: 'EU', child: `Under ${EU_CHILD[c]}`, site: 'https://www.edpb.europa.eu/about-edpb/about-edpb/members_en', ...EU_EXTRA[c],
  })),
  ...[['NO', 'Norway', 'Under 13'], ['IS', 'Iceland', 'Under 13'], ['LI', 'Liechtenstein', '? Under 16']].map(([c, n, child]) => place(c, n, {
    laws: ['GDPR (through the EEA agreement)'], group: 'EU', child, site: 'https://www.edpb.europa.eu/about-edpb/about-edpb/members_en',
  })),
  place('UK', 'United Kingdom', {
    laws: ['UK GDPR', 'Data Protection Act 2018', 'PECR', 'Online Safety Act 2023', 'Digital Markets, Competition and Consumers Act 2024'],
    site: 'https://ico.org.uk/for-organisations/', breach: '72 hours, unless unlikely to put people at risk', child: 'Under 13',
    say: ['The same contents as for the EU, naming the ICO as regulator', 'How to complain to the organisation itself about data (since 19 June 2026)', '[sells] The 14-day right to cancel. If customers are not told, they get up to 12 more months. Downloads and streaming have different rules'],
    act: [
      'With no office in the UK, appoint a UK representative in writing and name them in the policy, unless the processing is occasional, low risk and without large-scale sensitive data', 'Pay the ICO data protection fee unless exempt',
      '[cookies,ads] Ask before non-essential cookies. Advertising and cross-site tracking always need consent. Cookies used only for statistics to improve the service can be exempt since the 2025 Act, on conditions set by the ICO',
      '[content,social] Do an illegal content risk assessment and a children\'s access assessment, whatever the size of the service (Online Safety Act)',
      '[subscriptions] New subscription rules for contracts made from 1 January 2027: clear key information before the contract, reminders, easy exit, cooling-off',
      '[kids] Follow the 15 standards of the ICO Children\'s Code. It covers services children are likely to use, even if not aimed at them',
    ],
    dates: [['2026-06-19', 'Duty to handle data protection complaints'], ['2027-01-01', 'New rules for subscription contracts']],
  }),
  place('CH', 'Switzerland', {
    laws: ['Federal Act on Data Protection (FADP)'], site: 'https://www.edoeb.admin.ch/en', breach: 'As soon as possible, if a high risk is likely. No fixed number of hours',
    say: ['Every country data is sent to, by name, and the safeguard. Stricter than the EU here'], act: ['Foreign operators with large-scale, regular, high-risk processing must appoint a Swiss representative'],
  }),
  place('TR', 'Turkey', {
    laws: ['Law No. 6698 (KVKK)'], site: 'https://www.kvkk.gov.tr/', breach: '72 hours',
    say: ['The Article 10 contents: who the operator and any representative are, purposes, who receives data and why, how and on what legal basis it is collected, and rights', '? The notice (aydinlatma metni) in Turkish, kept separate from any consent text'],
    act: ['Foreign operators must appoint a representative and register in VERBIS. The small business exemption does not cover them', 'Standard contracts for transfers abroad must be filed within 5 business days of signing', '[marketing] Register with the IYS system and record marketing consent there within 3 business days, or it is invalid. Covers senders abroad too'],
  }),
  place('UA', 'Ukraine', { laws: ['Law on Personal Data Protection (2010)'], site: 'https://zakon.rada.gov.ua/laws/show/2297-17', say: ['? Purposes, recipients and rights must be told at collection'], act: ['A GDPR-style replacement (bill 8153) passed its first reading in 2024 and was still not adopted in October 2026. Check its status'] }),
  place('RS', 'Serbia', { laws: ['Law on Personal Data Protection (2018)'], site: 'https://www.poverenik.rs/en/', breach: '72 hours', child: '? Under 15', say: ['Close to the GDPR in content'], act: ['Foreign operators need a local representative, much as under the GDPR'] }),

  // ---------------------------------------------------------------- North America
  place('US', 'United States (federal)', {
    laws: ['FTC Act', 'COPPA', 'CAN-SPAM', 'ROSCA', 'DMCA', 'Take It Down Act', 'Health Breach Notification Rule'], site: 'https://www.ftc.gov/business-guidance/privacy-security',
    child: 'Under 13: verified parental permission before collecting', breach: 'Set by state law: every state has one',
    say: ['Everything in the policy must be true: a false one is a deceptive practice', '[kids] An online notice with the operator\'s name, address, phone and email, linked where data is collected, and a direct notice to the parent. The written retention policy for children\'s data goes in it', '[content] A copyright policy with the registered agent, and a rule for repeat infringers'],
    act: [
      '[kids] Separate parental permission for most sharing with third parties, unless it is integral to the service', '[marketing] Every marketing email needs a working unsubscribe link and a postal address', '[marketing] Automated marketing texts need prior express written consent (TCPA)',
      '[subscriptions] Clear terms before taking card details, express consent, and a simple way to stop (ROSCA). The FTC click-to-cancel rule was struck down in July 2025',
      '[content] Register a copyright agent, renewed every three years, to get safe harbor protection', '[content] Take down intimate images shared without consent within 48 hours of a valid request, and explain clearly how to ask (Take It Down Act)', '[health] Health apps outside HIPAA must report breaches under the FTC rule',
      'Courts often apply disability law (ADA) to websites, though no federal rule sets a standard for private businesses. WCAG 2.1 AA is the usual benchmark',
    ],
    dates: [['2026-04-22', 'Amended COPPA rule applies in full'], ['2026-05-19', 'Take It Down Act removal duty in force']],
  }),
  place('US-CA', 'California', {
    laws: ['CalOPPA (no size limit)', 'CCPA (over a threshold)', 'Automatic Renewal Law', 'SB 243 (companion chatbots)'], site: 'https://cppa.ca.gov/regulations/', group: 'US',
    say: ['How the app responds to Do Not Track signals, and whether others track users across sites (CalOPPA)', 'If CCPA applies: categories for the last 12 months, sources, purposes, recipients, retention, whether data is sold or shared, and the rights'],
    act: ['CCPA applies above 26,625,000 dollars revenue (28,488,750 from 2027), 100,000 consumers or households bought, sold or shared, or half of revenue from selling or sharing data', '[ads] If CCPA applies: a "Do Not Sell or Share" link, and honour Global Privacy Control', '[subscriptions] If people can sign up online, let them cancel entirely online. Get express consent to the renewal terms, and send a yearly reminder for annual plans', '[ai] Companion chatbots: disclosure and safety duties'],
    dates: [['2027-01-01', 'CCPA revenue threshold rises']],
  }),
  ...[
    ['US-VA', 'Virginia', '100,000 residents, or 25,000 and over half of revenue from selling data', null],
    ['US-CO', 'Colorado', '100,000 residents, or 25,000 and any revenue or discount from selling data', ['2027-01-01', 'Automated decision law (SB 26-189) takes effect']],
    ['US-CT', 'Connecticut', '35,000 residents, or any sensitive data, or offering personal data for sale', ['2026-07-01', 'Lower threshold applies']],
    ['US-UT', 'Utah', '25 million dollars revenue, and 100,000 residents or 25,000 with half of revenue from sales', null],
    ['US-OR', 'Oregon', '100,000 residents, or 25,000 and 25% of revenue from selling data', null],
    ['US-TX', 'Texas', 'No number. Small businesses are largely exempt, but need consent to sell sensitive data', null],
    ['US-NE', 'Nebraska', 'No number. Small businesses are largely exempt', null],
    ['US-MT', 'Montana', '25,000 residents, or 15,000 and over 25% of revenue from selling data', null],
    ['US-DE', 'Delaware', '35,000 residents, or 10,000 and over 20% of revenue from selling data', null],
    ['US-IA', 'Iowa', '100,000 residents, or 25,000 and over half of revenue from selling data', null],
    ['US-NH', 'New Hampshire', '35,000 residents, or 10,000 and over 25% of revenue from selling data', null],
    ['US-NJ', 'New Jersey', '100,000 residents, or 25,000 and any revenue or discount from selling data', null],
    ['US-TN', 'Tennessee', '25 million dollars revenue, and 175,000 residents or 25,000 with half of revenue from sales', null],
    ['US-MN', 'Minnesota', '100,000 residents, or 25,000 and over 25% of revenue from selling data', null],
    ['US-MD', 'Maryland', '35,000 residents, or 10,000 and over 20% of revenue from selling data. Selling sensitive data is banned', null],
    ['US-IN', 'Indiana', '100,000 residents, or 25,000 and over half of revenue from selling data', ['2026-01-01', 'Law in force']],
    ['US-KY', 'Kentucky', '100,000 residents, or 25,000 and over half of revenue from selling data', ['2026-01-01', 'Law in force']],
    ['US-RI', 'Rhode Island', '35,000 residents, or 10,000 and over 20% of revenue from selling data. Check too whether the duty on websites to name who they sell data to applies below that', ['2026-01-01', 'Law in force']],
    ['US-OK', 'Oklahoma', '100,000 residents, or 25,000 and over half of revenue from selling data', ['2027-01-01', 'Law takes effect']], ['US-LA', 'Louisiana', '25 million dollars revenue, or data of 75,000 residents, households or devices, or half of revenue from selling data. Any one is enough', ['2027-01-01', 'Law takes effect']],
    ['US-AL', 'Alabama', 'More than 25,000 residents, or over 25% of revenue from selling data. Businesses under 500 employees that do not sell data are exempt', ['2027-05-01', 'Law takes effect']], ['US-VT', 'Vermont', '35,000 residents, or sensitive data of 3,000, or offering the data of 3,000 for sale. Health data rules reach further', ['2028-01-01', 'Law takes effect']],
  ].map(([c, n, threshold, date]) => place(c, n, {
    laws: ['State consumer privacy law'], group: 'US', site: 'https://iapp.org/resources/article/us-state-privacy-legislation-tracker/',
    say: ['If covered: the kinds of data, purposes, what is shared with whom, and how to use the rights and appeal a refusal. The usual rights are access, correct, delete, copy, and opt out of targeted ads, sale and serious profiling. States differ: Iowa has no right to correct'],
    act: [threshold ? `${threshold.startsWith('?') ? '? ' : ''}Applies from: ${threshold.replace(/^\? /, '')}` : '? Look up the threshold'], dates: date ? [date] : [],
  })),
  place('US-WA', 'Washington State', { laws: ['My Health My Data Act'], group: 'US', site: 'https://www.atg.wa.gov/protecting-washingtonians-personal-health-data-and-privacy', say: ['[health] A separate consumer health data privacy policy, linked from the home page'], act: ['[health] Consent to collect or share health data beyond what is needed for the service asked for. Small businesses are covered, and people can sue under the Consumer Protection Act'] }),
  place('US-IL', 'Illinois', { laws: ['Biometric Information Privacy Act'], group: 'US', site: 'https://www.ilga.gov/legislation/ilcs/ilcs3.asp?ActID=3004', say: ['[biometrics] A public policy with a retention schedule and rules for destroying biometric data'], act: ['[biometrics] Written release before collecting (an electronic signature counts). People can sue. Since August 2024, repeated collection from one person counts as one violation'] }),
  place('CA', 'Canada', {
    laws: ['PIPEDA', 'CASL (anti-spam)'], site: 'https://www.priv.gc.ca/en/', breach: 'As soon as feasible, if there is a real risk of significant harm', child: 'Regulator expects parental consent under 13',
    say: ['Name or title, and contact, of the person accountable for privacy, and how to ask for access', 'That data may be handled outside Canada, if it is. The regulator expects openness about this'], act: ['[marketing] Consent before marketing messages, sender identity and an unsubscribe that works within 10 business days'],
    note: 'Bill C-36 would replace PIPEDA. As of the check date it was not law.',
  }),
  place('CA-QC', 'Quebec', {
    laws: ['Law 25'], group: 'CA', site: 'https://www.cai.gouv.qc.ca/', child: 'Under 14',
    say: ['Title and contact of the person in charge of personal information, published on the website', 'Standard terms in French, given first. Only then can a version in another language bind people (Charter of the French Language, section 55)', '? The privacy policy in French too'], act: ['Privacy impact assessment before sending data outside Quebec, and for any new system that handles personal data', '[cookies,location] Tell users first about any technology that identifies, locates or profiles them, and how to switch it on', 'Privacy settings must start at the most private level. Cookie settings are excepted'],
  }),
  place('MX', 'Mexico', {
    laws: ['LFPDPPP (2025)'], site: 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf',
    say: ['A Spanish aviso de privacidad with the operator\'s name and address, and necessary purposes kept apart from voluntary ones (Article 15)', 'How to use the ARCO rights: access, rectify, cancel, oppose, and how to revoke consent'],
    act: ['No registration of the notice is needed', 'The regulator is now the Secretaria Anticorrupcion y Buen Gobierno. Remove references to INAI, which was dissolved'],
  }),

  // ---------------------------------------------------------------- Latin America
  place('BR', 'Brazil', {
    laws: ['LGPD', 'ECA Digital (Law 15.211/2025)', 'Consumer Defence Code', 'Marco Civil da Internet'], site: 'https://www.gov.br/anpd/', breach: '3 business days (6 for small operators), to the ANPD and to affected people', child: 'Children (under 12) need a parent\'s specific consent (LGPD Article 14). Accounts of users up to 16 must be linked to a parent\'s, on services aimed at minors or likely to be used by them (ECA Digital Article 24)',
    say: ['The name and contact of the person in charge of data (encarregado). The regulator can waive this for some operators', '? A Portuguese version of the policy', '[sells] Offers and product information in Portuguese', '[sells] The 7-day right to cancel online purchases, with a full refund'],
    act: ['[kids,social] Applies to any service minors are likely to use: accounts up to 16 linked to a guardian, no ad profiling of minors, no loot boxes in games for minors', '[kids] Content unsuitable for minors needs real age verification. Ticking a box does not count', 'Use a recognised basis for transfers abroad, such as the ANPD standard clauses'],
    dates: [['2026-03-17', 'ECA Digital in force']],
  }),
  place('AR', 'Argentina', { laws: ['Law 25.326'], site: 'https://www.argentina.gob.ar/aaip', say: ['Purpose, recipients, that a database exists, who runs it and their address, whether answers are required and what happens if refused, and the rights to access, correct and delete (Article 6)', '? The regulator\'s own prescribed wording about AAIP'], act: ['Private databases meant to provide reports must be registered (Article 21). Check whether yours counts', '[sells] A clearly visible "Boton de arrepentimiento" as soon as the site opens, usable without signing up (Disposition 954/2025, which replaced Resolution 424/2020)', '[subscriptions] A clearly visible "Boton de baja de servicio" as soon as the site opens (Disposition 954/2025, which replaced Resolution 316/2018)'], note: 'Bills to replace the law were pending in mid-2026.' }),
  place('CL', 'Chile', {
    laws: ['Law 19.628, reformed by Law 21.719 from October 2027'], site: 'https://www.bcn.cl/leychile/navegar?idNorma=1209272', child: 'Under 14, once Law 21.719 applies',
    say: ['From October 2027, on the website: the policy with its date and version, who runs the app and their legal representative, postal address and email, kinds of data and people, recipients, purposes and legal basis (Article 14 ter)'], act: ['Law 21.719 was postponed from 1 December 2026 to 15 October 2027 (Law 21.855). Do not write as if it already applies'],
    dates: [['2027-10-15', 'Law 21.719 takes effect']],
  }),
  place('CO', 'Colombia', { laws: ['Law 1581 of 2012', 'Law 2573 of 2026'], site: 'https://www.sic.gov.co/', say: ['A data treatment policy with the operator\'s name, address, email and phone, purposes, rights, who handles requests and how, and the start date (Decree 1377 of 2013, Article 13)'], act: ['Get prior, informed consent and keep proof (Law 1581, Article 9)', '? Companies above 100,000 UVT in assets register databases in the RNBD', '[sells] Five business days to withdraw from distance sales, from delivery or, for services, from the contract. Some exceptions (Law 1480, Article 47)'], dates: [['2026-11-19', 'Law 2573 of 2026 in force. Check what it changes']] }),
  place('PE', 'Peru', { laws: ['Law 29733', 'Supreme Decree 016-2024-JUS'], site: 'https://www.gob.pe/anpd', breach: '48 hours, to the regulator. Affected people too, if it may harm their rights', say: ['? Spanish notice with purposes, recipients, transfers, retention and rights'], act: ['Large-scale processing needs a data protection officer', '? Register databases with the ANPD', '[sells] Provide an online complaints book (libro de reclamaciones), with a permanent, visible link (Law 32495)'], dates: [['2025-03-30', 'New regulation in force']] }),
  place('EC', 'Ecuador', { laws: ['Organic Law on Personal Data Protection (2021)'], site: 'https://spdp.gob.ec/', breach: '5 days, unless a risk to people is unlikely', child: 'Under 15 needs a legal representative', say: ['GDPR-style contents, including legal basis, retention, transfers, contact details with a phone number, and what happens if data is refused or wrong (Article 12)'], act: ['? Check registration and officer duties'] }),
  place('UY', 'Uruguay', { laws: ['Law 18.331'], site: 'https://www.gub.uy/unidad-reguladora-control-datos-personales/', breach: '72 hours', say: ['Purposes, recipients, that a database exists, who runs it and their address, whether answers are required and what happens if refused, rights, and transfers abroad (Article 13)'], act: ['Register databases with URCDP (Article 29)'] }),
  place('CR', 'Costa Rica', { laws: ['Law 8968'], site: 'https://www.prodhab.go.cr/', breach: '5 business days to tell affected people. Sources differ on the regulator\'s deadline', say: ['? Express informed consent, with purposes, recipients and rights'], act: ['Register databases with PRODHAB, except purely internal ones'] }),
  place('PA', 'Panama', { laws: ['Law 81 of 2019'], site: 'https://www.antai.gob.pa/', breach: '72 hours. Sources differ on whether a first alert is due sooner', say: ['? Purposes, recipients, retention and rights'] }),

  // ---------------------------------------------------------------- Asia
  place('CN', 'China (mainland)', {
    laws: ['Personal Information Protection Law (PIPL)', 'Cybersecurity Law', 'Data Security Law', 'Network Data Security Regulations'], site: 'https://www.cac.gov.cn/', child: 'Under 14: parental consent and separate rules for the data', breach: 'Immediately, to the regulator and to affected people',
    say: ['Who runs the app and how to reach them, and the purpose and method of processing, easy to notice and in clear language (PIPL Article 17)', '? In Chinese, with each recipient, data type and retention period', 'A list of third-party SDKs and what each collects, expected by the ministry (MIIT)'],
    act: ['Separate consent, not a ticked privacy policy, for sending data abroad unless another legal basis covers it', 'Foreign operators must set up a body or representative in China and report its name and contact (PIPL Article 53)', 'Publishing an app there needs a filing with MIIT, and stores reject apps without one. Foreign companies usually need a local entity or partner', '[ai] Label generated content, visibly and in its metadata (since September 2025). Public services that can shape opinion also need a security assessment and an algorithm filing'],
    note: 'Stop sign: get local advice before launching in China.',
  }),
  place('HK', 'Hong Kong', { laws: ['Personal Data (Privacy) Ordinance'], site: 'https://www.pcpd.org.hk/', say: ['A collection statement: purpose, who receives the data, whether it is required, and access and correction rights'], act: ['[marketing] Tell people and get consent before direct marketing, and offer a free opt-out. Breaking this is a crime'] }),
  place('TW', 'Taiwan', { laws: ['Personal Data Protection Act'], site: 'https://law.moj.gov.tw/ENG/LawClass/LawAll.aspx?pcode=I0050021', say: ['? Who collects, purpose, type, period, place, recipients and method of use, rights, and what happens if data is refused (Article 8)'], act: ['Notify people of breaches (Article 12). Reports to the regulator are added once the amendments start'], note: 'Amendments passed in late 2025 create a new commission. Their start date was not fixed when last confirmed.' }),
  place('JP', 'Japan', {
    laws: ['Act on the Protection of Personal Information (APPI)', 'Specified Commercial Transactions Act', 'Telecommunications Business Act'], site: 'https://www.ppc.go.jp/en/', breach: 'For reportable breaches: first report within about 3 to 5 days, full report within 30 (60 if it may be deliberate wrongdoing)',
    say: ['Name and address, the representative\'s name for a company, the purpose of use, and how to make requests', 'Security measures taken', 'When relying on consent for a transfer abroad: the country, its data protection system, and the recipient\'s measures (Article 28)', '[sells] A seller page (tokushoho): legal name (not a nickname or site name), full address, phone, price, payment, delivery time, returns. Companies also name a representative'],
    act: ['[cookies,ads] If the app counts as a telecom service, such as messaging or social networking: tell users about data sent to outside services, or publish it (external transmission rule, since June 2023)'], dates: [['2027-01-17', 'Tougher criminal penalties (2026 amendment)'], ['2028-07-17', 'Latest start of the main 2026 amendment']],
  }),
  place('KR', 'South Korea', {
    laws: ['Personal Information Protection Act (PIPA)', 'AI Basic Act', 'E-Commerce Act'], site: 'https://www.pipc.go.kr/eng/', child: 'Under 14', breach: '72 hours',
    say: ['Purposes, retention, how data is destroyed, recipients, processors, rights and how to use them, cookies and how to refuse them, and the privacy officer or department (PIPA Article 30)', 'In Korean, with the data items and any transfers abroad. A translated foreign policy is not enough', '[ai] Tell users in advance that AI is used, and label generated content'],
    act: ['Ask for each kind of consent separately, such as collection, sharing with others, sensitive data and marketing (PIPA Article 22)', 'Large foreign operators need a local representative'], dates: [['2026-01-22', 'AI Basic Act in force, with a grace period on fines'], ['2026-09-11', 'Stronger PIPA duties and fines of up to 10% of revenue']],
  }),
  place('IN', 'India', {
    laws: ['Digital Personal Data Protection Act 2023 and Rules 2025', 'IT Act and SPDI Rules 2011', 'IT Rules 2021', 'Consumer Protection (E-Commerce) Rules 2020'], site: 'https://www.meity.gov.in/', child: 'Under 18 under the DPDP Act', breach: 'DPDP (from May 2027): without delay, with details within 72 hours. CERT-In also has a 6-hour rule for cyber incidents, to confirm',
    say: ['? A named grievance officer with contact details, answering within a month', 'From May 2027: a standalone, itemised notice with the data, purpose, how to withdraw consent, and how to complain to the Data Protection Board', '[sells] Legal name, office address, customer care contact and a named grievance officer, who acknowledges complaints within 48 hours and settles them within a month', '[sells] Return, refund, exchange, warranty and delivery terms'],
    act: ['From May 2027: let people read the notice and consent request in English or any language in the Eighth Schedule', 'From May 2027: answer requests about personal data within 90 days', '[kids] From May 2027: no tracking, behavioural monitoring or targeted ads for under-18s', '[content] Since 20 February 2026: remove content within 3 hours of a court or government order, intimate images within 2 hours of a complaint, settle removal complaints in 36 hours and others in 7 days', '[content] ? Publish user rules and the grievance officer\'s details as the IT Rules require'],
    dates: [['2026-11-13', 'Consent manager rules start'], ['2027-05-13', 'Main DPDP duties start (sources differ by a day)']],
  }),
  place('PK', 'Pakistan', { laws: ['Prevention of Electronic Crimes Act 2016'], site: 'https://moitt.gov.pk/', act: ['No general privacy law was in force in late 2026. The Personal Data Protection Bill was still pending'] }),
  place('BD', 'Bangladesh', { laws: ['Personal Data Protection Act 2026'], site: 'https://ictd.gov.bd/', act: ['A new law was passed in April 2026. Confirm its start date and duties in the gazette'], say: ['? Consent-based notice with purposes and rights'] }),
  place('LK', 'Sri Lanka', { laws: ['Personal Data Protection Act No. 9 of 2022'], site: 'https://www.dpa.gov.lk/', say: ['? GDPR-style contents'], act: ['The core duties (Part I) and the rules for controllers and processors (Part III) start on 1 January 2027. No date was set yet for people\'s rights, marketing messages and penalties'], dates: [['2027-01-01', 'Core duties take effect']] }),
  place('NP', 'Nepal', { laws: ['Individual Privacy Act 2018'], site: 'https://lawcommission.gov.np/', say: ['? Purpose and consent at collection'], act: ['[sells] Register with the Department of Commerce, and show name, address, contact, registration and tax number on the site (E-Commerce Act 2025)'] }),
  place('SG', 'Singapore', { laws: ['Personal Data Protection Act 2012', 'Spam Control Act'], site: 'https://www.pdpc.gov.sg/', child: 'Under 13, by regulator guidance. From 13 to 17 only if they understand what they agree to', breach: '3 calendar days after deciding it must be reported: 500 or more people, or likely significant harm', say: ['Business contact details of a data protection officer', '? Purposes'], act: ['Appoint a data protection officer', '[marketing] Check the Do Not Call registry before marketing calls or texts to Singapore numbers, unless the person clearly agreed. Applies from abroad too'] }),
  place('MY', 'Malaysia', { laws: ['Personal Data Protection Act 2010, amended 2024'], site: 'https://www.pdp.gov.my/', breach: '72 hours, then affected people within 7 days', say: ['The notice in both Malay and English'], act: ['Appoint a data protection officer above 20,000 people, 10,000 with sensitive data, or for regular monitoring, and tell the Commissioner within 21 days', '[social] Licensed platforms must check that account holders are 16 or older'], dates: [['2025-06-01', 'Officer and breach duties in force'], ['2026-06-01', 'Child Protection Code for licensed platforms']] }),
  place('ID', 'Indonesia', {
    laws: ['Personal Data Protection Law 27/2022', 'Government Regulation 33/2026'], site: 'https://peraturan.go.id/', breach: '3 x 24 hours',
    say: ['Tell people before processing, whatever the legal basis', 'An Indonesian version'], act: ['Answer requests to access, correct, withdraw consent or restrict within 3 x 24 hours', 'Register as an electronic system operator (PSE), including foreign apps', '[kids,social] Age limits for high-risk platforms'],
    dates: [['2026-03-28', 'Age limits for high-risk platforms'], ['2027-01-16', 'Government Regulation 33/2026 takes effect']],
  }),
  place('TH', 'Thailand', { laws: ['Personal Data Protection Act 2019'], site: 'https://www.pdpc.or.th/', child: 'Under 10: a parent. From 10 to 20: a parent too, unless the minor can legally act alone', breach: '72 hours, unless unlikely to put people at risk', say: ['The legal basis, and any transfer abroad'], act: ['Foreign operators must appoint a representative in Thailand'] }),
  place('VN', 'Vietnam', { laws: ['Personal Data Protection Law 91/2025', 'Decree 356/2025', 'Cybersecurity Law 116/2025'], site: 'https://vanban.chinhphu.vn/', child: 'Consent of the child\'s legal representative', breach: '72 hours. Sources differ on which breaches it covers', say: ['? A Vietnamese notice with purposes, types, recipients and rights'], act: ['File processing and transfer impact assessments. Small businesses and start-ups have a five-year grace period for some of this'], dates: [['2026-01-01', 'New law in force'], ['2026-07-01', 'Cybersecurity Law in force']] }),
  place('PH', 'Philippines', { laws: ['Data Privacy Act 2012', 'Internet Transactions Act 2023'], site: 'https://privacy.gov.ph/', breach: '72 hours, to the regulator and to affected people', say: ['What is collected, purposes, method, recipients, the operator\'s identity and contact, retention, and rights including to complain (Data Privacy Act, section 16)'], act: ['Appoint a data protection officer', 'Register with the NPC at 250 staff. Smaller operators too, if they hold sensitive data on 1,000 people, process regularly, or the processing is risky', '[sells] Show on the home page: business name, address, phone and email (Internet Transactions Act)'] }),

  // ---------------------------------------------------------------- Oceania
  place('AU', 'Australia', {
    laws: ['Privacy Act 1988', 'Spam Act 2003', 'Australian Consumer Law', 'Online Safety Act 2021'], site: 'https://www.oaic.gov.au/', breach: 'As soon as practicable once serious harm is likely, with up to 30 days to assess a suspected breach',
    say: ['Decisions made with computer programs that could significantly affect people, and the data used (since 10 December 2026)', 'Likely overseas recipients and, where practicable, their countries', '[sells] Nothing that excludes consumer guarantees, such as "no refunds". "No refunds for change of mind" is fine'],
    act: ['The Privacy Act generally applies from 3 million Australian dollars turnover, with exceptions such as health services and trading in data', '[social] Social media accounts are banned under 16. The big platforms are named, others must check whether they are covered', '[marketing] Consent, identity and unsubscribe in every message', '[kids] Check the Children\'s Online Privacy Code: due by 10 December 2026, start date not confirmed'],
    dates: [['2025-12-10', 'Social media minimum age of 16'], ['2026-12-10', 'Automated decisions must be in the privacy policy']], note: 'Removal of the small business exemption was proposed but not law.',
  }),
  place('NZ', 'New Zealand', { laws: ['Privacy Act 2020', 'Consumer Guarantees Act'], site: 'https://www.privacy.org.nz/', breach: 'As soon as practicable, if serious harm is likely', say: ['Tell people when their data comes from someone else (IPP 3A)'], act: ['Appoint a privacy officer'], dates: [['2026-05-01', 'IPP 3A applies']] }),

  // ---------------------------------------------------------------- Middle East
  place('AE', 'United Arab Emirates', { laws: ['Federal Decree-Law 45/2021', 'DIFC and ADGM data protection laws in the free zones'], site: 'https://uaelegislation.gov.ae/en', breach: 'ADGM: 72 hours. DIFC and the federal law have their own rules', say: ['? Purposes, recipients, transfers and rights', '? Which regime applies: federal, DIFC or ADGM'], act: ['The federal law\'s detailed regulations were still unpublished in December 2026. Operators get about six months once they are', '[kids] Child Digital Safety Law: verifiable parental consent for data of under-13s, no targeted ads to children, and age checks that fit the risk. Covers foreign platforms aimed at the UAE'], dates: [['2026-01-01', 'Child Digital Safety Law in force, with one year to comply']] }),
  place('SA', 'Saudi Arabia', { laws: ['Personal Data Protection Law', 'E-Commerce Law'], site: 'https://sdaia.gov.sa/en/', breach: '72 hours', say: ['A privacy policy available before collecting', '? An Arabic version'], act: ['Register with SDAIA if the main activity is processing personal data, or if sensitive data is processed. Open to companies abroad since 2026', '[sells] Show name, address, contact and commercial registration. Consumers can cancel within 7 days if they have not used the product or service (E-Commerce Law, Articles 6 and 13)'], dates: [['2027-05-26', 'Consumer Protection Law replaces the E-Commerce Law, with up to a year to comply']] }),
  place('QA', 'Qatar', { laws: ['Law No. 13 of 2016'], site: 'https://www.ncsa.gov.qa/en', breach: '72 hours', say: ['? Purposes, recipients and rights'], act: ['Get the regulator\'s permission before processing sensitive data. That includes health, religion, relationships and any data about children (Article 16)', '[kids] ? Parental consent and a notice for sites aimed at children'] }),
  place('BH', 'Bahrain', { laws: ['Law No. 30 of 2018'], site: 'https://www.pdp.gov.bh/en/', breach: '72 hours', say: ['The operator\'s full name, field of activity and address, purposes, and anything else needed to be fair (Article 17)'], act: ['Get written permission first for automatic processing of sensitive or biometric data (Article 15)'] }),
  place('OM', 'Oman', { laws: ['Personal Data Protection Law (Royal Decree 6/2022, amended by 68/2026)'], site: 'https://www.mtcit.gov.om/', breach: '72 hours', say: ['In writing before processing: operator and processor, data protection officer\'s contact, purpose and source, how it is processed and disclosed, and rights (Article 14)'], act: ['Applies to people in Oman wherever the processing happens', 'Get explicit consent and be able to prove it in writing (Article 10)', '[health,biometrics] Get a permit first (Article 5)'], dates: [['2026-02-05', 'Fully enforceable'], ['2026-09-07', 'Amendments in force']] }),
  place('KW', 'Kuwait', { laws: ['CITRA data privacy regulation', 'E-Transactions Law'], site: 'https://www.citra.gov.kw/', act: ['The privacy regulation covers licensed telecom and internet providers. Other businesses fall under the E-Transactions Law'] }),
  place('JO', 'Jordan', { laws: ['Personal Data Protection Law No. 24 of 2023'], site: 'https://www.modee.gov.jo/', breach: '72 hours to the regulator, 24 hours to affected people', say: ['? Purposes, period, recipients and rights'], act: ['Prior written consent, with its purpose and period, unless an exception applies (Article 4)'] }),
  place('IL', 'Israel', { laws: ['Privacy Protection Law, Amendment 13', 'Communications Law (spam)'], site: 'https://www.gov.il/en/departments/the_privacy_protection_authority', breach: 'Immediately, for serious incidents', say: ['Extended notice contents under section 11', 'Whether giving data is required by law or voluntary'], act: ['Some operators need a data protection officer', '[marketing] Prior written consent for marketing by email, SMS, fax or automated call, with a narrow exception for existing customers. Mark messages as advertising and let people opt out (section 30A)'], dates: [['2025-08-14', 'Amendment 13 in force']] }),

  // ---------------------------------------------------------------- Africa
  place('ZA', 'South Africa', { laws: ['POPIA', 'PAIA', 'Electronic Communications and Transactions Act'], site: 'https://inforegulator.org.za/', child: 'Under 18', breach: 'As soon as reasonably possible', say: ['The section 18 contents, including the right to object and to complain to the Information Regulator', '[sells] Full name, legal status, address, phone, email, full price and terms, and a 7-day cooling-off period (ECT Act, sections 43 and 44)'], act: ['Register the information officer', 'Publish a PAIA manual on the website. The small business exemption ended in 2021', '[marketing] Consent before electronic marketing to anyone who is not already a customer (POPIA section 69)'], dates: [['2025-04-17', 'Amended regulations in force']] }),
  place('NG', 'Nigeria', { laws: ['Nigeria Data Protection Act 2023', 'GAID 2025'], site: 'https://ndpc.gov.ng/', child: '? Under 18', breach: '72 hours, if people are likely at risk', say: ['Who the operator is and how to reach them, before collecting', 'Purposes, legal basis, recipients, retention, rights, complaints to the NDPC and automated decisions, in a privacy policy (section 27)'], act: ['[kids] A parent must consent for a child, with a check of age and consent', 'Data controllers of major importance must register, appoint an officer and file yearly audit returns. Check whether the app counts as one'], dates: [['2025-09-19', 'GAID in force']] }),
  place('KE', 'Kenya', { laws: ['Data Protection Act 2019'], site: 'https://www.odpc.go.ke/', child: 'Under 18', breach: '72 hours', say: ['The section 29 contents: rights, purposes, recipients and safeguards, contact, security measures, whether data is required, and what happens if it is refused'], act: ['Register with the ODPC, including from abroad. Businesses under 5 million shillings turnover and 10 staff are generally exempt. Valid for 24 months'] }),
  place('GH', 'Ghana', { laws: ['Data Protection Act 2012'], site: 'https://dataprotection.org.gh/', say: ['What is collected, the operator\'s name and address, purpose, whether it is required and what happens if refused, recipients, and the rights to access and correct (section 27)'], act: ['Register with the Data Protection Commission and renew every two years'] }),
  place('UG', 'Uganda', { laws: ['Data Protection and Privacy Act 2019'], site: 'https://pdpo.go.ug/', breach: 'Immediately', say: ['What is collected, the operator\'s name and address, purpose, whether it is required and what happens if refused, recipients, rights and retention (section 13)'], act: ['Everyone who collects or processes personal data must register'] }),
  place('RW', 'Rwanda', { laws: ['Law No. 058/2021'], site: 'https://dpo.gov.rw/', breach: '48 hours, with a report within 72', child: 'Under 16', say: ['? Purposes, recipients, retention and rights'], act: ['Register with the authority', 'Get a registration certificate that allows it before storing data outside Rwanda'] }),
  place('TZ', 'Tanzania', { laws: ['Personal Data Protection Act 2022'], site: 'https://www.pdpc.go.tz/', say: ['Purpose, that it is an authorised purpose, and recipients, before collecting (section 23)'], act: ['Register with the PDPC. Valid for five years. The grace period is over'] }),
  place('EG', 'Egypt', { laws: ['Law No. 151 of 2020', 'Ministerial Decision 816/2025'], site: 'https://mcit.gov.eg/en', breach: '72 hours to the regulator, for every breach. Affected people within 3 business days after that', child: 'Under 15: a guardian\'s written consent. From 15, the child\'s or the guardian\'s. Children\'s data counts as sensitive', say: ['? Purposes, recipients, period and rights'], act: ['A licence or permit is needed before processing personal data, with extra ones for some activities'], dates: [['2026-11-01', 'Grace period over: full compliance expected']] }),
  place('MA', 'Morocco', { laws: ['Law 09-08'], site: 'https://www.cndp.ma/', say: ['Who runs the app, purposes, recipients, whether answers are required and what happens if refused, and the rights to access and correct (Article 5)', '? The CNDP filing number'], act: ['Declare processing to the CNDP. Get permission first for sensitive data, and for transfers to countries without adequate protection'] }),
  place('ET', 'Ethiopia', { laws: ['Personal Data Protection Proclamation 1321/2024'], site: 'https://eca.et/', say: ['What is collected, why, how it is used, who gets it and how long it is kept'], act: ['Register with the Ethiopian Communications Authority. Data collected in Ethiopia must be stored there, and transfers abroad have conditions'] }),
];

export const ALIASES = { GB: 'UK', EEA: 'EU', EUROPE: 'EU', USA: 'US', UAE: 'AE', KSA: 'SA' };
