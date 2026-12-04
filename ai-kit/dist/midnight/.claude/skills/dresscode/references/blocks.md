# DressCode blocks (75)

Install any of these with `npx shadcn add @dresscode/<name>`; it lands in `components/dresscode/<name>.tsx`. Blocks wear the theme already; you change their content, not their style.

### Hero sections
The first screen of a landing page: one promise, the actions that follow it and a look at the product. Centered or split, with an email sign-up, an aurora background, the theme's colored band or a code sample.

#### `hero-centered`: Centered with product shot
A headline, two actions and three reassurances over a picture of the product, drawn in markup so it wears the theme.
When to use: Landing-page hero when the product picture should sit big and centered under the headline. Good default for a product with one main screen.
After installing: Redraw the product picture under the headline as the user's main screen (its rows, labels and numbers).

#### `hero-split`: Split with product cards
Copy and actions on the left, the invoice, the payment and the reminder it sends stacked on the right.
When to use: Landing-page hero with the copy on the left and three small product cards on the right. Best when the product has a few concrete objects to show (a booking, a payment, a reminder).
After installing: The three cards are an invoice, a payment and a reminder: turn them into the user's own objects. Delete the rating line unless the user gave a real rating.

#### `hero-signup`: Email sign-up
A centered promise with the sign-up form in the hero itself, checked as you type, and a thank-you when it is sent.
When to use: Hero whose main action is an email sign-up or waitlist, with no product picture. Use before launch or for a newsletter.
After installing: Point the form at the user's real sign-up; keep the validation and the thank-you state.

#### `hero-aurora`: Aurora background
Slow, soft color drifting behind a large headline, made from the theme's own colors. It stands still for people who turn motion off.
When to use: A large-type hero with slow color drifting behind it, for a brand-led page with no product picture yet. Only when the user wants atmosphere; it is the loudest hero.
After installing: Keep it to the headline, one line and two actions.

#### `hero-band`: On the colored band
The copy on the theme's band color, with the product overlapping the band's lower edge.
When to use: Hero on the theme's colored band with the product overlapping the band's lower edge. Use it when the theme puts its band on the hero; then no other section may use the band.

#### `hero-developer`: With a code sample
For an API or developer tool: the pitch on the left and a request in three languages, with a copy button, on the right.
When to use: Hero for an API, SDK or developer tool: the pitch on the left, a code sample in three languages on the right. Not for consumer products.
After installing: Replace the request with a real call to the user's API.

### Logo clouds
Show who already uses the product: a quiet row of wordmarks, a bordered grid beside a heading, or a strip that scrolls sideways forever. The wordmarks take the theme's muted ink, light and dark.

#### `logo-cloud-row`: Row of wordmarks
One line of copy over a single row of customer wordmarks, each in its own type treatment, that wraps to two or three across on smaller screens.
When to use: A quiet row of customer wordmarks under the hero. ONLY with real customers the user named; otherwise leave the section out.

#### `logo-cloud-grid`: Bordered grid
A short heading, a line of copy and a link beside a grid of equal cells, one wordmark in each, three across on desktop and two on phones.
When to use: Customer wordmarks in a bordered grid beside a heading. ONLY with real customers; otherwise leave it out.

#### `logo-cloud-marquee`: Scrolling marquee
Wordmarks that scroll sideways forever with faded edges. They pause under the pointer and stand still in a tidy grid on keyboard focus or for people who turn motion off.
When to use: Customer wordmarks scrolling sideways. ONLY with many real customers; otherwise leave it out.

### Feature sections
Say what the product does: a grid of six features, alternating rows with pictures of the product, tabs that swap the picture per job, a checklist, three cards or a side-by-side comparison. Every picture is drawn in markup, so it wears the theme.

#### `features-grid`: Six-feature grid
A centered heading over six features in three columns, each an icon in a soft accent square, a title and a line or two.
When to use: Six short features in three columns, each an icon, a title and a line. Use when features are many and simple; no product pictures needed.

#### `features-rows`: Alternating rows
Three features down the page, each a heading, a line and three points beside a small picture of the product, switching sides row by row.
When to use: Three features down the page, each with three points and a product picture, alternating sides. Best for a landing page's main features section.
After installing: Redraw each small picture as the user's product doing that feature.

#### `features-tabs`: Tabs per job
A tab for each job the product does, keyboard-friendly, each swapping in a picture of the product doing it.
When to use: One tab per job the product does, each tab swapping in a product picture. Use for 3 to 5 jobs that each deserve a picture, when the page is already long.
After installing: One tab per job; redraw each picture.

#### `features-checklist`: Checklist with product
A heading and six checked points with a short line each, beside the client portal they add up to.
When to use: A heading and six checked points beside one product picture. Good for 'everything you get' or a section that sums the product up; a good section to put on the band.
After installing: Redraw the portal picture as the user's product.

#### `features-cards`: Three cards
Three cards of equal height in a row, each a small picture of the feature over a title, a line and a link.
When to use: Three equal cards, each a small picture, a title, a line and a link. Use for exactly three features or three audiences.

#### `features-comparison`: Comparison
The product against spreadsheets and email: the same six jobs in two columns, crosses against checks, the product's column raised.
When to use: The product against the old way (spreadsheets, email, paper) in two columns of crosses and checks. Use when the user's pitch is replacing a manual process.
After installing: Name the real old way and the jobs; replace the logo in the product column.

### Bento grids
Features in cells of mixed sizes, each with a small working picture of the product, numbers or charts. Tidy rows on desktop that fold to one column on phones, in every theme, light and dark.

#### `bento-grid-product`: Product features
Six cells of mixed spans, one wide, one tall and one wide again, each a feature with a small picture of it working.
When to use: Six features in cells of mixed sizes, each with a small working picture. Use instead of features-grid when every feature can be shown, for a richer look.

#### `bento-grid-metrics`: Metrics and charts
Five cells built around one big number each, backed by a tiny chart: monthly bars, a progress ring, a sparkline, a split bar and weekday bars.
When to use: Five cells built around one big number with a tiny chart each. ONLY for real figures (the user's own data or a demo dashboard); never invented results.

#### `bento-grid-showcase`: Showcase cell
One large cell with a rich picture of the product that runs off its edges, beside four smaller cells with a small picture each.
When to use: One large cell with a rich product picture beside four small cells. Use when one feature matters most.

#### `bento-grid-three-up`: Three-up
One wide and two narrow cells in a row, each an inset panel with a picture of the product above a short title and a line.
When to use: One wide and two narrow cells in a row, each a picture over a title. A compact features row for three features.

### How-it-works sections
Show how someone gets from sign-up to the first result in three or four steps. Numbered cards, a timeline with a picture of the product at each step, or a row of cards joined by connectors.

#### `steps-numbered`: Numbered cards
Three steps in three cards, each with a big number, a short title and one line of help.
When to use: How it works in three numbered cards. Use when getting started takes three clear steps.

#### `steps-timeline`: Timeline with pictures
A vertical line with numbered dots; each step has a title, a line of text and a small picture of the product at that step.
When to use: A vertical timeline of steps, each with a small product picture. Use when each step has something to show.

#### `steps-cards`: Cards with connectors
Four step cards in a row joined by arrows on desktop and stacked on phones, each with an icon and how long the step takes.
When to use: Four step cards in a row joined by connectors, each with how long it takes. Use for an onboarding or setup flow.

### Stats sections
The numbers that prove the product works: a quiet row under the hero, cards with a trend for each figure, or big numbers on the theme's colored band.

#### `stats-row`: Row of figures
Four results in a hairline grid, each a big figure in the accent color with one line on what it means.
When to use: Four results in a hairline grid with big accent figures. ONLY with real numbers the user gave you.

#### `stats-cards`: Cards with trends
A heading and four stat cards, each with a short caption, the change on last year and a small bar strip of the months behind it.
When to use: Four stat cards with a trend strip each. ONLY with real numbers.

#### `stats-band`: On the colored band
Big numbers on the theme's band color beside a heading, a line of copy and a link to the full report.
When to use: Big numbers on the theme's band beside a heading. ONLY with real numbers; it uses the page's one band.

### Testimonial sections
What customers say, in their own words: a lead quote with two smaller ones, one featured story with its result, a wall of short quotes, or a carousel that shows one at a time.

#### `testimonials-grid`: Lead quote and two more
One large quote in a card beside two smaller ones with star ratings, each with the person's initials, name and role.
When to use: One large quote and two smaller ones. ONLY with real quotes from real people the user gave you; otherwise leave the section out. Remove the star ratings unless they are real.

#### `testimonials-featured`: Featured story
One large quote with the person, their role and their company's wordmark, and the result it brought beside it in big figures.
When to use: One customer story with its result in big figures. ONLY with a real story and real figures.

#### `testimonials-wall`: Wall of quotes
A masonry wall of twelve short quotes of different lengths under a heading and an overall rating.
When to use: A wall of twelve short quotes and an overall rating. ONLY with many real quotes and a real rating.

#### `testimonials-carousel`: Carousel
One quote at a time with previous and next buttons and position dots. No autoplay, arrow keys work, and each change is announced politely.
When to use: One quote at a time with previous and next. ONLY with real quotes.

### Integration sections
Show what the product connects to: a grid of integration tiles beside the pitch, the product at the center of a hub, or a full list grouped by kind with a live search.

#### `integrations-grid`: Grid beside the pitch
The pitch on the left and eight integration tiles on the right, each a kind of tool with an icon and one line on what it does.
When to use: The pitch beside eight integration tiles. Use when the product connects to other tools the user named.

#### `integrations-hub`: Hub
The product's mark in the middle with eight integration tiles around it, joined by lines; on phones it becomes a plain grid.
When to use: The product mark in the middle of eight integrations joined by lines. Use for a product whose point is connecting tools.
After installing: Replace the center mark with the user's logo.

#### `integrations-list`: Grouped list with search
Every integration grouped by kind, with a search field that filters them as you type and an empty state when nothing matches.
When to use: Every integration grouped by kind with a live search. Use for a dedicated integrations page, not a landing section.

### Pricing sections
What it costs and what you get: three plans with a monthly or yearly switch, a full comparison table, one plan on its own, a usage calculator and a calm Free against Pro.

#### `pricing-tiers`: Three plans
Three plans with the middle one recommended and a monthly or yearly switch that changes the prices and says what yearly saves.
When to use: Three plans with the middle one recommended and a monthly/yearly switch. The default for a pricing section or page with three plans.
After installing: Set each plan's monthly and yearly price, features and action; make the note under each price match the user's yearly discount. It opens on yearly prices: change `useState<Period>("yearly")` to the period the user priced (usually `"monthly"`) and fix the line that says which prices are showing.

#### `pricing-compare`: Comparison table
Every feature of every plan in one table. On phones it scrolls sideways inside its own box while the feature names stay put.
When to use: Every feature of every plan in one table that scrolls inside its own box on phones. Use on a pricing page under the plans.
After installing: One row per feature the user listed; group rows if there are many.

#### `pricing-single`: Single plan
One plan and one price, everything it includes as a two-column checklist, a single action and a line of reassurance.
When to use: One plan, one price and a two-column checklist. Use when there is only one paid plan.

#### `pricing-calculator`: Usage calculator
Usage pricing with a slider for invoices a month: the price, the plan it falls in and the cost per invoice follow as you drag.
When to use: Usage-based pricing with a slider. Use only when the price depends on usage.
After installing: Change the unit (invoices a month) to the user's unit and the price steps to theirs.

#### `pricing-two-plans`: Free and Pro
Two plans side by side, Free and Pro, with what changes when you upgrade said in plain words.
When to use: Free and Pro side by side with what changes when you upgrade. Use for exactly two plans.

### FAQ sections
The questions people ask before they sign up, answered: an accordion, every answer open in two columns, a contact card beside the questions, or questions grouped by topic.

#### `faq-accordion`: Accordion
A centered heading over the questions as a column of cards that open one at a time.
When to use: A centered column of questions that open one at a time. The default FAQ for 5 to 8 questions.

#### `faq-two-column`: Two columns, all open
Every question and answer visible at once in a two-column grid, for short answers people should not have to click for.
When to use: Every answer visible in two columns. Use for short answers people should not have to click for (billing, plans).

#### `faq-with-contact`: With a contact card
The heading and a card for people who still have a question on the left, the accordion on the right.
When to use: An accordion beside a card for people who still have a question. Use when the user has a support channel to point to.

#### `faq-categories`: Grouped by topic
Questions sorted into billing, payments, account and security, with a topic list beside an accordion for the chosen topic.
When to use: Questions grouped by topic with a topic list. Use for a help page with more than ten questions.

### Blog sections
Recent posts on a landing page or a blog index: a row of cards, one featured post beside three more, or a compact list with a topic filter. The covers are typographic, in the theme's colors, so no photos are needed.

#### `blog-cards`: Post cards
Three recent posts as cards, each with its own typographic cover, under a heading with a link to every article.
When to use: Three recent posts as cards with typographic covers. Use for a blog teaser on a landing page.

#### `blog-featured`: Featured post
One large featured post with a big-number cover beside a list of three more.
When to use: One featured post beside three more. Use at the top of a blog index.

#### `blog-list`: List with topic filter
A compact list of posts with date, topic and reading time, filtered by topic.
When to use: A compact post list filtered by topic. Use for a blog index page.

### Call-to-action sections
The section that asks for the sign-up before the footer: on the theme's colored band, in a centered card, with an email form or beside a look at the product.

#### `cta-band`: On the colored band
The closing promise and two actions on the theme's band color, the way the Orbit template ends its page.
When to use: The closing promise and two actions on the theme's band. Use when the band is not used elsewhere on the page.

#### `cta-card`: Centered card
A raised card on the page with a heading, a line, two actions and three small reassurances under them.
When to use: A raised card with a heading, a line, two actions and three reassurances. The default closing section when the band is already used.

#### `cta-signup`: Split with email sign-up
The promise on the left and an email form on the right that checks the address and says thank you when it is sent.
When to use: The closing promise beside an email form. Use when the closing action is an email sign-up.

#### `cta-product`: With a product picture
Copy and actions beside a small picture of the product, drawn in markup, inside one large rounded panel.
When to use: Closing copy beside a small product picture in one large panel. Use when the page has shown little of the product so far.

### Contact sections
Ways for people to reach the team: a contact form that checks itself, the support channels side by side, or a form to book a demo with sales.

#### `contact-form`: Contact form
Name, email, topic and message, checked as you leave each field and on send, with the other ways to reach the team beside it.
When to use: A contact form with the other ways to reach the team beside it. Use for a contact page.

#### `contact-options`: Support channels
Chat, email, the help center and sales in four cards, each with what it is for, how fast it answers and an action.
When to use: Chat, email, help center and sales in four cards. Use when the user has several real support channels.

#### `contact-sales`: Book a demo
A short pitch with three benefits next to a form for work email, company, team size and a preferred time.
When to use: A pitch beside a book-a-demo form. Use for a sales or enterprise page.

### Footers
The bottom of every page: link columns with the logo, a newsletter sign-up, one compact row or a large wordmark across the bottom edge. Real footer, nav and list markup throughout.

#### `footer-columns`: Link columns
The logo and a line beside four columns of links, with the copyright and the social links in a bar underneath.
When to use: The logo and a line beside four columns of links, with copyright and social links below. The default footer for a product site.

#### `footer-newsletter`: With a newsletter
An email sign-up across the top that checks the address and says thank you, then five link columns and the bottom bar.
When to use: An email sign-up above five link columns. Use when the user has a newsletter.

#### `footer-simple`: One compact row
The logo, a few links, social icons and the copyright in a single row that wraps neatly on phones.
When to use: Logo, a few links and copyright in one row. Use for a small site or a single page.

#### `footer-wordmark`: Large wordmark
Links and a call to action above, and the product's wordmark set very large across the bottom edge.
When to use: Links above a very large wordmark across the bottom. Use for a brand-led page.
After installing: Replace the Acme wordmark with the user's product name.

### Login pages
Sign-in screens that check each field as you leave it and show what happens next. A centered card, a split page on the theme's band, providers first, a magic link and a six-digit code.

#### `login-card`: Centered card
Email and password with a show toggle, remember me, a forgot-password link, Google and GitHub, and a spinner, then a signed-in state.
When to use: A centered sign-in card with password, providers and a signed-in state. The default sign-in page.

#### `login-split`: Split with the band
The form open on the page and, beside it on the theme's band, what the product does, two figures and a customer's words. The band steps aside on phones.
When to use: The sign-in form beside a panel on the band. Use when the band is free and the page should sell while people sign in.
After installing: Replace the band panel's product claims and quote with real ones, or remove the quote.

#### `login-social`: Providers first
Google, GitHub, Apple and single sign-on on one side, then email on the other; single sign-on turns the email side into a company lookup.
When to use: Providers first (Google, GitHub, Apple, SSO), then email. Use when most people sign in with a provider.

#### `login-magic-link`: Magic link
Email only. After sending, it says where the link went, with a resend button that counts down and a way to change the address.
When to use: Email-only sign-in with a magic link and a resend countdown. Use for passwordless products.

#### `login-two-factor`: Two-step code
A six-digit code that checks itself when the last digit is in, an error for a wrong one, resend and a backup code. In the demo, 123456 is right.
When to use: A six-digit code step. Use after sign-in when two-step verification is on.
After installing: Remove the demo code (123456) check and call the user's verification.

### Sign-up pages
Account creation that checks each field as you leave it and says what happens next. A card with a password strength meter, a split page with the free plan beside the form, and a team invite.

#### `signup-card`: Card with password rules
Name, work email and a password with a strength meter and the rules it still misses, the terms, and a spinner, then a confirm-your-email state.
When to use: A sign-up card with a password strength meter and a confirm-your-email state. The default sign-up page.

#### `signup-split`: Split with the free plan
The form beside a panel listing what the free plan includes and a customer's words. On phones the form comes first.
When to use: The sign-up form beside what the free plan includes. Use when there is a free plan to sell.

#### `signup-invite`: Team invite
Who invited you to which workspace, your role and who is already there, then your name and a password and one button to join.
When to use: Accepting a team invite: who invited you, your role, then name and password. Use for invite links.

### Stat cards
The row of figures at the top of a dashboard: the number, how it moved since last month and what it means. With trend badges, small charts, progress toward a goal or a period switch.

#### `stat-cards-trend`: With trend badges
Four figures for the month in one card split four ways, each with its change on last month as an up or down badge and a line of context.
When to use: Four figures in one card split four ways, each with an up or down badge and a line of context. The default KPI row at the top of a dashboard.
After installing: Set the user's four figures, their change and the note under each.

#### `stat-cards-sparkline`: With small charts
Four wide cards, each pairing a figure with its own small chart: a running total, weekly bars, a line against your terms and a stepped balance.
When to use: Four wide cards, each a figure with its own small chart. Use when each KPI has a history worth showing.

#### `stat-cards-progress`: Goals with progress
This month's targets: a ring for the revenue goal with what is left and the pace, and bars for the other goals.
When to use: Goals with a ring and progress bars. Use when the dashboard tracks targets.

#### `stat-cards-comparison`: With a period switch
Switch between this month, last month and this quarter; every figure, change and comparison bar follows.
When to use: KPIs with a this month / last month / quarter switch. Use when people compare periods.

### Settings pages
The pages behind the gear icon: a profile form with a save bar, notification switches, plan and billing, and the team with roles and invites. Real labels, fieldsets and checks throughout.

#### `settings-profile`: Profile form
Photo from initials, name, email, business name, time zone and a short bio, checked as you go, with a save bar that appears only when something changed.
When to use: A profile form with a save bar that appears when something changed. Use for the profile tab of settings.

#### `settings-notifications`: Notifications
Email and push switches for each event, in groups for invoices, payments, clients and product news, with a pause-all control and a reset to the defaults.
When to use: Email and push switches per event in groups. Use for the notifications tab of settings.
After installing: Group the events the user's product sends.

#### `settings-billing`: Plan and billing
The current plan with its renewal date and a plan change dialog, usage meters, the card on file and a history of bills to download.
When to use: Current plan, usage meters, card on file and bill history. Use for the billing tab of settings.

#### `settings-team`: Team and invites
Members with their roles, an invite form, pending invites to resend or revoke, removal behind a confirm dialog and the seat count.
When to use: Members, roles, invites and seats. Use for the team tab of settings.

### Empty and error states
What a screen says when there is nothing to show or something broke, and the way out it offers. A first-run empty list, a search with no matches, a 404 page and a 500 page.

#### `states-empty`: First-run empty list
The invoice list before the first invoice: an icon, a line, the main action and two other ways to start, importing or a template.
When to use: A first-run empty list with the main action and two other ways to start. Use for any list before its first item.

#### `states-no-results`: No search results
What was searched, the filters as chips you can remove, a clear-filters button and suggestions that say which filter hides the matches.
When to use: No search results, with removable filter chips. Use under a search or filter that found nothing.

#### `states-not-found`: 404 page
A big 404 in the theme's display face, a search that finds the page as you type, the way back home and a few useful places.
When to use: A 404 page with a search and useful places. Use as app/not-found.tsx.

#### `states-error`: 500 page
A plain apology, a retry that shows a spinner, a status page link and an error reference with a copy button.
When to use: A 500 page with a retry and an error reference. Use as an error boundary page.

---
DressCode AI kit v4.2.3 for Midnight. Generated by tools/build-ai-kit.mjs from ai-kit/source; edit the source, not this file.
