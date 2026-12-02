# The counter: product spec

Written Mon Nov 16, 2026, at Youssef's request, from what is already decided in `HANDOVER.md` (section 2), `docs/ARCHITECTURE.md` (section 9), `docs/HOSTING.md` and `research/counter/precedents.md`. Where this file and those disagree, this file says so and marks it **[proposal]**: it needs his yes. Design: the "The Counter" canvas (Claude Design), https://claude.ai/artifact/V8Hc5rrkwDWoPVJ49qVQ17 (private; source files in `apps/counter/design/`).

## 0. Where it stands, Tue Nov 17 (read this first)

Sections 3 and 4 below are the plan of Nov 16; this is what is built, and the milestones as they stand now. Test cases: `TESTING.md`.

**Built, tested, running on staging (the MVP):**

1. **Actions, grouped by company.** Once (the strike, Nov 27), weekly (Sundays off X, Instagram-free Tuesdays), several days (a month off, ready, none yet), and steps (any day).
2. **Six words instead of an account.** Made on the device; a ticket per action and per round (Argon2id, on the device); only the ticket is sent. The ticket ends with its round.
3. **Count once; "I'm in", then "I did it".** Counting ahead for every dated action and every weekly round.
4. **Anywhere on Earth.** Your own day, wherever you live, with "I did it yesterday".
5. **Weekly rounds and their history.** One round open at a time; the past rounds with in and did it.
6. **Your words and your record on your device only.** One button on return; "Show my words"; "Forget me on this device". The server keeps no history of anyone.
7. **Where, if you want:** country, city, postal code; nothing shown under 10; the remainder rule.
8. **What Amazon lost:** addresses and payment methods, added to totals, capped, never next to a ticket.
9. **Against fakes:** the puzzle (proof of work), the rate limit (IP scrambled, in memory, ten minutes), removals counted in public.
10. **Batches:** numbers every five minutes, areas once a day.
11. **Calendar feed:** every dated and weekly action, reminder the day before, no email.
12. **Two looks:** dark, and the bright 90s one; follows the device.
13. **Privacy page in his voice; feedback line; Claude disclosure.**
14. **Staging until launch:** stamped database, yellow stripe, pretend dates; three test servers on the Mac.

**Still to do for the MVP (by Wed Nov 25):** deploy to Uberspace and nolistofwho.org (Thu Nov 19, waits on his account and domain); the registrar in the privacy page; nightly backups; tune the ticket cost on his Android phone; short guides on the Amazon and Facebook pages; the share image; the source public (Codeberg or GitHub); one person reviews the privacy design; fixes from the test week.

**Milestones after the MVP (proposal, Nov 17):**

| | Name | By | What it adds |
| --- | --- | --- | --- |
| M1 | **German, more steps, check on any device** | Sun Dec 13 (first Sunday off X) | German. Steps for X and Google. Each round publishes its list of tickets, so a device can check "was I counted?" without asking the server about one ticket. Fixes from the privacy review. |
| M2 | **The map and the neighbourhood** | Sun Jan 3 | The map, tiles served by us; goals per area ("Kreuzberg 36: 500 people"). |
| M3 | **Shops by name, and paper codes** | Wed Jan 20 (leave X together) | Shops and groups join by name: a second, checkable number. Paper one-time codes handed out in bookshops and stalls. |
| M4 | **Anyone can call an action** | February 2027 | Groups propose actions, once or weekly; he approves on a small admin page, no code. RSS feed or his own website for news. Installable page. No email, decided Nov 17. |
| M5 | **Many counters, one number** | Q2 2027 | Run your own counter; counters publish totals; a page adds them up. Arabic. |

## 1. What it is, in three sentences

A public number: how many people did a thing against big tech, together, on a date. One ticket per person per action, and **no list of who**: the site cannot hand over names because it never has them. It counts things people did, which is stronger than a signature.

**It is for every direct action, not for Amazon only (Youssef, Nov 16).** The Amazon deletion, the X shutdowns, the Attention Strike, Meta, and whatever comes next are all rows in the same list. The home screen shows every action, grouped by company: all of big tech, Amazon, X, Meta, Google. Each action has a **company** (or "all of big tech"), a **kind** (a day with a date, or a step for any day) and **who called it** (us, or another group such as Take Back Big Tech).

## 2. Who uses it, and for what (use cases)

**The person who joins**

| # | Use case | What happens |
| --- | --- | --- |
| 1 | I see the action and the number | Action page: date, the ask in one paragraph, the count as the hero, who called it (Take Back Big Tech, linked). Reads without JavaScript. |
| 2 | I join before the day: "I'm in" | Email + a secret word, hashed on my device into a ticket (about 1 to 2 seconds). Only the ticket is sent. |
| 3 | On the day I press "I did it" | Same email and word give the same ticket; the second press marks "did it". Two public numbers: in, and did it. |
| 4 | I did it yesterday | The strike stays joinable on Nov 27 and Nov 28. |
| 4b | Anywhere on Earth (Youssef, Nov 17: "it makes sense to anyone on earth") | A dated action means your own day, in your own time zone, as strikes do in practice (Take Back Big Tech's page gives only the date; Earth Hour is 8:30 pm local time). The count opens when the date begins in the first place on Earth (UTC+14) and closes when the day after has ended in the last (UTC-12): for Nov 27, Thu Nov 26 10:00 UTC to Sun Nov 29 12:00 UTC. Only the day is stored, as before. |
| 5 | I press twice, or come back on another device | "You're already counted." No error, no detail. |
| 6 | I forgot my word | I count as a new person. The page says this before I choose the word. |
| 7 | I say where I am (optional) | Country from a short list, and a postal code. An area is shown only at 10 or more people; below that it rolls up (first 3 digits, city, country, "elsewhere in the world") with the remainder rule, so nothing can be worked out by subtraction. |
| 8 | I add my numbers (Amazon action, optional) | Addresses deleted, payment methods deleted (1, 2, 3, 4+). Added to a running total, never stored with the ticket, first join only, capped. |
| 9 | I want to know what you kept | The receipt, after joining, in plain words: what stayed on my device, what was sent, what was kept, what was added to a total and forgotten, what was held for minutes, what the host's network saw. |
| 10 | I want to tell people | A share image made in my browser (story 1080×1920, square 1080×1080): "One of 4,312". No personal number. Nothing uploaded. |
| 11 | I want to know what's next | Every action ends in the next action: its date, "I'm in", and "add to my calendar". One calendar feed carries all future dates. No emails. |
| 12 | I want this device to remember | A tick box, off by default. Stores action names only, never the ticket. |
| 13 | I use Tor Browser, or a screen reader | No captcha puzzles, no scripts from other sites. The hashing shows progress. The page says "Works in Tor Browser". |

**People around it**

| # | Use case | What happens |
| --- | --- | --- |
| 14 | An organiser (Take Back Big Tech) wants a public count of their strike | Their sign-up form keeps names and emails; ours keeps none. They link the action page and quote the number. |
| 15 | A sceptic or a journalist checks the claim | The footer says what is stored and what is not, where it runs, and links the source (AGPL). "Fake entries removed: n" is public. |
| 16 | Someone floods it with fake entries | ALTCHA (self-hosted proof of work), the cost of the ticket hash, a rate limit held in memory. Youssef removes clear abuse; the removed number goes up. |
| 17 | Someone with power demands the list | There is none: tickets, areas, days. An email cannot be recovered from a ticket without guessing both the email and the word. |
| 18 | Youssef is offline on Nov 27 | The counter runs alone. States change by date (upcoming, today, past). Backups run nightly to a second provider. |
| 19 | Sat Nov 28: the count is the story | Past actions freeze and show as a result: in, did it, areas, the sums. |

## 3. The MVP: live Wed Nov 25

**In**

- Two actions on one page: `attention-strike-2026` (the main one) and `amazon-delete-2026` ("I deleted my Amazon account", with the sums).
- The home page: every action, grouped by company, with a filter (all of big tech, Amazon, X, Meta, Google), dates and counts. The X dates are listed as upcoming.
- **Steps in the MVP [proposal, moved up from M1]:** "I cancelled Prime", "I requested my data from Amazon", "I deleted Facebook", "I switched to less personalised ads". A step is one more row with no date and one number, so it costs little, and steps are what people already send screenshots of.
- The ticket: Argon2id in the browser (hash-wasm), email and word never sent.
- Two numbers: in, did it. States: upcoming, today, past.
- Place: country + postal code, optional, 10-or-more and remainder rules, shown as a list of areas.
- Changed Nov 24 (Youssef: "optional, not necessarily related to a ticket"): only the country sits next to the ticket. City and postal code are counted apart in `places`, with no ticket and no day. Pause also on more than 3,000 new tickets in an hour (`COUNTER_PAUSE_PER_HOUR`). `secure_delete` on.
- The sums for the Amazon action.
- The receipt. The share image (both sizes). The next action and the calendar feed.
- "Remember on this device" tick box.
- Bots: ALTCHA, rate limit (hashed IP in memory, key replaced every 10 minutes), fake entries removed: n, and a small admin command to remove entries.
- Batching: the total every five minutes, areas once a day.
- The footer: what is kept, what is not, the IP sentence, the host and where it runs, the source, the three rules, the Claude disclosure, "Works in Tor Browser".
- English. Mobile first. Text readable without JavaScript.

**Out of the MVP**

- **The map [proposal, changes the Nov 11 evening decision "a map is part of the MVP"].** Nine days, one builder, and the map needs its own tiles served by us. The MVP shows areas as a list with bars; the map is milestone 2. If he wants the map on Nov 25, something else has to leave.
- German and Arabic. Email reminders. Goals. Shops by name. Accounts, comments, leaderboards of people, payments: never.

**Stack (decided Nov 11):** Node, SvelteKit server-rendered with the Node adapter, SQLite, hash-wasm, ALTCHA. One process, one database file, portable in an afternoon. No third-party scripts, fonts or tiles.

**Data kept:** `actions(slug, title, ask, company, kind, called_by, date, state, next)`, `entries(action_slug, ticket, area, day, did_it)`, `totals(action_slug, name, sum)`, `removals(action_slug, count)`. Nothing else. No access logs with IP addresses.

**Dates to Nov 25**

| Date | What |
| --- | --- |
| Mon Nov 16 | Host chosen (Hetzner if a server was granted, else Uberspace). Spec and design agreed. Build starts. |
| Wed Nov 18 | Skeleton on the host: one action, the ticket works in Chrome, Firefox, Safari and Tor. |
| Fri Nov 20 | Join, already counted, did it, the receipt, the areas. |
| Sun Nov 22 | Public test link and public source. ALTCHA, rate limit, removals, footer, share image. Five people test on their phones; one person reviews the privacy design. |
| Tue Nov 24 | Fixes from the test. Backups. Load test for 1,000 people. |
| Wed Nov 25 | Live. |
| Thu Nov 26 | Published: article, carousel, X thread. |
| Fri Nov 27 | The strike. Youssef offline. |
| Sat Nov 28 | The count. |

## 4. After the MVP: five milestones [proposal, dates to agree]

| | Name | By | What it adds | Why then |
| --- | --- | --- | --- | --- |
| M1 | **More steps, and German** | Sun Dec 13 (first Sunday off X) | More steps, for X and Google. German. The repeating calendar reminder (an .ics file built in the browser: "remind me every week"). Fixes from the privacy review. | Steps are what people already send screenshots of. The X actions start Dec 13. |
| M2 | **The map and the neighbourhood** | Sun Jan 3 | The map of action: your area close up, the world far away, tiles served by us. Collective goals per area ("Kreuzberg 36: 500 people"). This is board tool 8, the scoreboard. | Needs enough entries to draw. The Nov 27 numbers give it its first data. |
| M3 | **Shops and organisations by name** | Wed Jan 20 (leave X together) | A second, checkable number: "4,312 people, 12 shops". Shops and groups join in public, with a name and a link. A count badge they can put on their own page, served without tracking. | The anonymous number can't be checked by an outsider; names of shops can. The first step toward the local-shop matcher. |
| M4 | **Anyone can call an action** | February 2027 | A group proposes an action (title, date, ask, link); Youssef approves; it gets its page, count and calendar entry. Installable page (PWA), no app store. Email reminders, with the word-for-word warning and a separate store, if he still wants them. | Take Back Big Tech and others get a counter without keeping a list. Feeds the directory of global actions (board 11). |
| M5 | **Many counters, one number** | Q2 2027 | The recipe: run your own counter on your own machine. Counters publish their totals in a small open file; a page adds them up. Arabic, right to left. | "Recipes, not platforms." No single server to pressure or to trust. |

## 5. Decided Nov 16 (Youssef)

- **The map waits:** areas as a list on Nov 25, the map in M2. ("We can postpone the map for sure.")
- **Host: Uberspace, for now.** Never Render. He creates the account and sets the password.
- **Address, for now:** his existing domain facesofhumanity.world. [proposal] Use `counter.facesofhumanity.world`, so the Faces of Humanity site keeps the main address and the counter can move to its own name later. To check: where the domain's DNS sits (a DNS provider on AWS or Cloudflare would undo the point).
- **Font: Barlow Condensed and Barlow** ("I think I like the fonts"), served by us, never from Google. Both are under the SIL Open Font License (check the licence file when the fonts are added).
- **Take Back Big Tech: ask first.** He sends them a message before their name goes on the page: are they happy with the counter, may we show their name and link, and how private it is. Draft: `content/queue/2026-11-16-take-back-big-tech-message.md`. If no answer by Nov 22, the page names the strike and links it, with no claim that they work with us.
- **Steps in the MVP, and every direct action in one list by company:** see section 3.

- **A second look to try: "before big tech" (Youssef, Nov 16).** "I wanted to have a 90s feel, hobbyist design… clean, but it gives pre-big tech." On the canvas as Direction B (three screens): system fonts only (Times, Courier, Verdana), so no font file at all; blue links, tables, grey buttons; the number as a hit counter. He picks A, B or a mix before the build reaches the pages.

- **Both looks, as a theme switch (Youssef, Nov 16):** "we can have it as a theme… the dark mode and the bright mode… we will have it as a selection anyway." Dark = direction A (black and green), bright = direction B (the 90s look). One set of pages, two style sheets, a switch on every page. The choice is kept on the person's device only. The share image stays A in both.
  - **Default (decided Nov 16):** it follows the phone's own dark or light setting. No random ("random is not very important, but to have the dark and the other theme").
  - **Which theme gets more people to press "I'm in" (his yes, Nov 16: "just the clicks, anonymously, very anonymously"):** two totals per theme, pages shown and joins. Plain totals, never kept with a ticket, never per person. The footer says so.

- **The privacy note, in his voice (Youssef, Nov 16):** a page, `/privacy`, linked from every footer. It says he used Render for all his deployments, found out it runs on Amazon's and Google's clouds, and moved to Uberspace for the privacy, with no logging; that nothing saying who you are is taken; and "for more privacy, use Tor Browser". "This has to be very clear." Kept exact: the ticket, the area and the day are kept, and the page says so.
- **Test week (Youssef, Nov 16):** he tests it properly and sends it to some close friends. First test actions: the Amazon steps and "I deleted Facebook", because the guides for both exist already (the Amazon five-step carousel of Nov 9, "How to leave Facebook" of Nov 15). To do: each action page links to its guide.
- **Take Back Big Tech is the big one (Youssef, Nov 16):** "if we can get them to use it and share it, this would be a huge effect."

- **The address: nolistofwho.org (Youssef, Nov 16: "I love no list of who. Let's do it.").** This replaces `counter.facesofhumanity.world`. Looked free on Nov 16 (DNS lookup; the registrar's search confirms). He buys it himself, at a registrar that passes his own test (to check: INWX in Berlin, or Njalla), not at GoDaddy. The new domain points straight to Uberspace. The site's title stays "The Counter"; the share image carries the address.

- **Confirmed: nolistofwho.org and Uberspace (Youssef, Nov 16).** "Already a good story to be after GoDaddy and Render." To do when the domain is bought: one more paragraph on `/privacy` ("My old domain was at GoDaddy; this one is at [registrar]"), and the story as a post: leaving Render and GoDaddy, with a "What you lose" part.

- **One person, one ticket: open again (Youssef, Nov 16).** His point: any email works, so it is not unique, and the same email with a new word is a second ticket. "We need to find something… how to get a voting ticket irreversible." What others do (checked Nov 16): every system that stops one person from counting twice checks who they are once, somewhere: a register at an election, a blind-signed credential after an ID check (NDSS 2019, e-petitions), Privacy Pass where an "attester" (in practice Apple, Google or Cloudflare) vouches for the device (RFC 9576, 2024), in-person "pseudonym parties". Whoever checks must remember who already got a ticket, which is a list of who. Options for his pick: (A) keep email + word, say plainly that the number counts tickets, not checked people; (B) a cloakroom ticket: a random code made on the device, no email, no word; (C) a check once at a stall or event, then an anonymous ticket (later milestone). Recommendation: A now, with honest wording; C as a milestone for actions that need it.
- **The 10-or-more rule stays and is said next to the "Where" field** (Youssef, Nov 16: "so people don't get scared to put it").

- **Decided Nov 17 (Youssef): six words, not email.** The device makes six random words (EFF list); the person keeps them on paper or in a photo; losing them is fine ("lose to be the same person"). Plus the anti-bot puzzle, the in-memory rate limit, removals and honest wording ("it counts tickets, not checked people"), and a feedback line on every page. Research: `research/counter/tickets.md`. Built and tested Nov 17.
- **Paper one-time codes, a milestone (Youssef, Nov 17: "I love the physical one-time code… it makes things local").** Bookshops and physical stalls hand out printed cards, each code usable once; nobody writes down who got one. A second number: "N people, M of them counted in person". Fits M3 (shops by name).
- **Staging until launch (Youssef, Nov 17).** Everything counted before the real launch is test data, wiped at launch. Built: `src/lib/server/stage.js`, see the README.
- **Weekly actions, to build after Thu Nov 19 (Youssef, Nov 17).** One action that repeats (for example Instagram-free Tuesdays, Sundays off X), made by the counter itself every week, with the history of past weeks on the page. Each week runs Anywhere on Earth (4b). **Counting ahead: yes** (Youssef: "very cool idea also to motivate each other to do it"): "I'm in for next Tuesday" during the week, "I did it" on the day, so each week shows two numbers, in and did it. Pledging is open for the next week only.
- **A ticket lives as long as one round of an action (Youssef, Nov 17).** Not a week by rule: one round of the action, from the moment you can say "I'm in" until the grace for "I did it" ends. The strike: one day. A weekly Tuesday: that Tuesday. "A month off Amazon": the whole month. Ticket = the six words + the action + the round's start date. The same six words serve every action and every round; only the ticket changes, so the server can't link rounds. A round has a start date, an end date (one day for most), and the Anywhere-on-Earth grace: "I'm in" before and during, "I did it" from the last day until the day after has ended everywhere.
- **Updates without a list (Youssef, Nov 17: "calendar to begin with is amazing").** No email box on the counter, and no Substack link. A calendar feed (`/calendar.ics`, page `/calendar`), built Nov 17: every dated action, all-day, with a reminder at 9:00 the day before; weekly actions join it when they exist. Later: his own website or an RSS feed.

## 6. Still open

1. **Where the source lives** by Nov 22: Codeberg, or GitHub.
2. **Who reviews the privacy design** before Nov 22. Nobody is named yet.
3. **The footer sentence on IP addresses:** confirm the wording.
4. **Node on his Mac:** his yes to install it.
5. **Weekly tickets:** one ticket per week (proposed: a leak shows one week, history kept on the device) or one ticket for all weeks (history on the server, but the record links a person's weeks). His call.
6. **Which weekly actions:** does "Sundays off X" replace the separate Dec 13 and Jan 3 actions? Instagram-free Tuesdays: from which Tuesday, and until when?

**Changed Nov 25, 2026 (Youssef; on the test copy, not live until his yes):** the six words are made once, in one box at the top of the front page (`src/lib/Words.svelte`, state in `src/lib/words.svelte.js`), not inside every action. A bar on every page says whether this device has words. An action page shows the words box only when there are none yet (people arrive there straight from a post); with words it is the question and one button. Words not ticked "remember" are held in the tab's memory only and are gone when it closes. Wide screens (900px and up): the front page is a directory in columns, like Yahoo in 1996; an action page has two columns.

**Open, Nov 25 (Youssef, after the deploy):** the weekly actions confuse him. Instagram Tuesdays said "today: Tue, 24 Nov" on Wednesday evening. Why: a round stays open until the day after has ended everywhere on Earth, so people can say "I did it yesterday"; for Tuesday that is Thursday 13:00 in Berlin, and the page calls that whole window "today". He wants "next" or "current", never a wrong "today", and for weekly actions two numbers: this round, and all rounds together. Not built yet.

**Changed Nov 25, evening (Youssef: "we count everything. We don't care about the distinct… easy to understand when I say I'm in, what I'm in for… which Tuesday or which Sunday"; live since Nov 25, 20:40, on his "Deploy the weekly change"):** a weekly round now closes when its day has ended everywhere on Earth; the day after ("I did it yesterday") stays only for actions that happen once, such as the strike. So a weekly page always shows the next day you can still do: "next: Tue, 1 Dec" before it, "now: Tue, 1 Dec" while that day runs somewhere. The word "today" is gone from weekly actions. The button says "I'm in for Tue, 1 Dec 2026". Under "Every Tuesday so far" there is one sum of all rounds; a person in for three weeks counts three times, because each week has its own ticket.

**Old backups deleted, Nov 25, about 21:10 (Youssef: "Delete them").** The six nightly copies on the server (Nov 20 to 25) all held the old format, with city and postal code next to the ticket. A fresh copy of the live database in the new format was made first and checked (same number of entries as live); then the five older files were removed, and today's old copy was replaced by the fresh one. No copy with a city next to a ticket is left on the server.

## Campaigns from other people (Youssef, Nov 28, 2026)

His words: "we need to clean and to add strikes and exodus dates on the counter .. make people able to add their campaigns .. which has to be accepted by me."

- **Another company (Youssef, Dec 2, 2026: "the person can suggest a new company like Palantir, Spotify ... they can enter a new company and then I can add it or not. Depends if the proposal was approved").** In the form, "Aimed at" ends with "Another company (not on the list)" and a field for its name (2 to 40 characters). The name waits with the proposal. It joins the list of companies only when the campaign is accepted with `scripts/review.js`; a refused proposal leaves nothing. A name that is already on the list means that company, so there is no second Spotify. Added companies are kept in their own small table; the first five stay in the code.
- **The form** is at `/propose`: name, what people do, one day or any day, aimed at which company, who is calling it, and an https link where the call can be read. The same puzzle and rate limit as counting, and the pause switch stops it too.
- **What is kept:** the text and the day it was sent, in the table `proposals`. No ticket, no email, no IP address. At most 200 wait at once.
- **Nothing is public until accepted.** There is no admin page. On the server: `node scripts/review.js` lists what waits; `accept <id> [slug]` turns one into an action and takes it off the list; `refuse <id>` deletes it. To change the wording, refuse it and add the action to `SEED`.
- **No answer to the sender**, because there is no way to reach them. The page says so and gives the contact address.
- **The front page:** in each group the dated actions come first, soonest first, then the steps. Actions that are over move to "Past actions" at the end. A box "Your campaign here" links to the form.
- **Not built:** weekly campaigns from others (a proposal is one day or a step), editing a waiting proposal, a note to Youssef when one arrives (the daily mail in `scripts/server/notify.sh` reports counts only).
- **State: LIVE, Sat Nov 28, 2026, 20:06 Berlin, on his word ("deploy").** Checked on nolistofwho.org: `/`, `/propose`, `/privacy` and an action page answer 200; the front page shows "Your campaign here"; the privacy page has the new section; the database still holds 19 entries and 10 actions, and no proposal waits. A copy of the database taken before the deploy was deleted after the check.
- **On the server:** `scripts/review.js` and the files it needs (`src/lib/server/counter.js`, `proposals.js`, `stage.js`, `src/lib/area.js`, `countries.js`) are copied next to the build; `scripts/deploy.sh` does not copy them yet. Run from `~/counter/app`: `COUNTER_STAGE=live COUNTER_DB=$HOME/counter/no_backup/live.db node scripts/review.js`.
- **Not done:** the public source (github.com/youssefhassan/nolistofwho) does not have this change yet; `scripts/publish-counter.sh` needs his yes.

**A note the moment a campaign is proposed (Youssef, Nov 29, 2026: "I want the proposal to come immediately... just to notify me and then we can check it together here"; LIVE Nov 29, 20:24, on his "Deploy everything").** When a proposal joins the waiting list, the server mails the organiser one line: a proposal is waiting, and how many. It carries none of the proposal's text, because the organiser's mailbox is at a big mail company for now; the text is read on the server with `scripts/review.js`. At most one note in ten minutes, so a flood of proposals is not a flood of mail. A test copy sends nothing. The cost, said on the privacy page: the note's time is finer than the day the proposal is stored with. The daily note (08:00) also gives the number waiting. There is still no admin page and no admin login.

## Milestones and effect (Youssef, Tue Dec 1, 2026). Milestones LIVE Dec 1, 20:29. The effect field on proposals LIVE Dec 1. The effect figures for our own actions: NOT yet, the sources are still to read

His words: "we have to do milestones. So for example, we're now 1 and 6 and 2. The numbers are really low. So the next milestone would be 10. And then the next milestone would be 100 and so on. And if we can calculate roughly losses per user for these companies ... per year you make Mark Zuckerberg lose X ... less money going to Amazon other than the orders that you will miss, other than the data points ... let's plan these milestones and purposes or effect or impact." (He named Avaaz as the model for milestones.)

### Milestones

- The ladder: 10, 25, 50, 100, 250, 500, 1,000, then 2,500, 5,000, 10,000 (Claude's proposal; his said 10, then 100. The steps between are there so the next one is never far).
- Each action shows: the number, the next milestone, and how many are missing ("6 of 10. 4 to go.").
- A reached milestone stays on the page with its day ("10 reached on Dec 14").
- Needs nothing new about people: it is the count we already keep. One new table: action, milestone, the day it was reached.
- Open: a weekly action (Tuesdays) counts per day; its milestone is for the best day so far, or for all days added up? His to decide.

### Effect: what one press is worth

Shown as an estimate, with the sum written out and the source named, on the action's page and in the form for a proposal (optional fields: an amount per person, per day or per year, and the link it comes from; checked by him like the rest).

First numbers (Dec 1, searches only; each to be read at the source before it goes on a page):

- Meta (Instagram, WhatsApp, Facebook together; Meta does not give a figure for Instagram alone): revenue 2025 $200.97bn; 3.58bn people a day in Dec 2025 (Meta's results for 2025). About $56 a person a year, about 15 cents a day, world average. Claude's division, not Meta's own "average revenue per person" figure, which is in the 10-K and still to read. Europe and North America are higher than the average; Meta stopped giving regions (to check).
- His example of $2 a day is about 13 times too high for the world average.
- Amazon Prime in Germany: 8.99 euros a month or 89.90 a year (press, Dec 1; amazon.de to check). Cancelling it is an exact amount, not an estimate. Orders not made: unknown per person; never guessed.
- X: corrected Dec 1, late. X's advertising revenue is in public filings again: SpaceX bought xAI (which owns X) on Feb 2, 2026 and listed in June 2026; its S-1 of May 20, 2026 gives X advertising of 1,844 million dollars for 2025. The user counts are still claims and estimates. See `research/reports/Counter effect figures per company.md`; Meta's own reported figure there is 57.03 dollars per daily person for 2025.
- "Data points you miss": no honest money figure exists. Said in words, not in money.

### The care (Claude's view, his to overrule)

- One day off is not revenue divided by 365 lost for certain: an advertiser may show the ad the next day. Say "about", and say what the sum is.
- At today's counts the money is tiny (6 people, one day, Meta: about 90 cents). Shown now, it works against us. Proposal: show the per-person figure from the start ("one year without Instagram: about $56 that Meta does not earn from you"), and show the total for everyone only from 100 people on.
- Never a made-up number: every figure has its source link next to it, as on the privacy page.

### As built (Dec 1)

- His decisions: the ladder as proposed (10, 25, 50, 100, ...); a weekly action counts all its rounds added up; a proposal can say what one person's part is worth.
- `src/lib/milestones.js` (the ladder, shared by browser and server); table `milestones` (action, mark, day); the home page shows "of 10" under each number, the action page a bar with "6 of 10. 4 to go to the next milestone." and each reached mark with its day. A mark stays when entries are removed later.
- Proposals: optional `effect` (10 to 160 characters) and `effect_url` (https, required with an effect). Shown by `scripts/review.js`; carried to the action on accept; the action page shows it as "an estimate" with its source link.
- Our own actions: since Dec 1, late (his yes: "Go with your recommendation"), two carry a figure, set in the seed: Cancel Prime 89.90 euros a year (Amazon's German price page) and Delete Facebook 72 euros a year (Meta's EU price without ads, for Facebook and Instagram together). X and the weekly days carry none.
- **Changed the same evening (Youssef, Dec 1):** the figure is not one person's part. It is a light, rough guess at a million: "If we reached million, Meta would lose this amount of money, or Amazon would lose the Prime subscription." And: "rough estimations in a light mood ... people should not take it very seriously." So the action page says "If a million of us did this: ..." with the source and "A rough guess, to give a feeling for the size. Do not take it too seriously." The form asks the same question. The columns keep their names. First guesses to check at the source: Meta about 56 dollars per person per year (2025, my division), so about 56 million dollars a year at a million; Amazon Prime in Germany 89.90 euros a year, so about 90 million euros a year at a million.
- **Changed again, later the same evening (Youssef, Dec 1):** "the main goal is to make people try to reach the next milestone ... what does it mean when 1,000 people don't open Instagram on Tuesdays? Of course, it's nothing comparable, but if it's million, if it's 10 million people on Tuesday close, it is something." So the figure is now a number for one person (`effect_each`, with `effect_unit` dollars or euros): with `effect_per`, 'year' (leaving, cancelling) or 'day' (a strike, a weekly day off). The page multiplies it: "What 1,000 would mean: about ... Not much yet. At a million: about ... That is something." Amounts are said with two figures at most (`roughly` in `src/lib/milestones.js`). The old text column `effect` stays in the file, unused.
- **And shorter (Youssef, Dec 1, late):** "You can remove do not take it too seriously and this stuff ... Just to say roughly." The line under the figure is gone; the amounts carry the word "roughly".
