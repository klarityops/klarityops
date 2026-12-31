# Website change log

Every change to the website, with the reason for it. Newest first.

**How to use this file.** Each release gets one section. Write what changed, why, and where it lives in the code. Add the section in the same commit as the change. This repository is public: do not write client details, lead data or account details here. The file is not published on the website (see `.vercelignore`).

---

## 31 December 2026: Inbox Sweep page mentions tabs and Compact view

| What changed | Why |
|---|---|
| The "Preview first" section says it works on your own Inbox tabs, and in Compact and Detailed view. | New since 1.2.0. Merge only once 1.2.5 is approved in the Chrome Web Store, because 1.1.8 does neither. |

---

## 31 December 2026: Bulk and Reports are open

| What changed | Why |
|---|---|
| On `/asana-tools`, Bulk and Reports show "Open to everyone" and a button to open them. | Both passed their tests on real Asana and everyone can sign in. |

---

## 31 December 2026: Tools for Asana, drawn scenes, icons and motion

| What changed | Why |
|---|---|
| The five screenshots on `/asana-tools` are now small drawn scenes (inline SVG in `asana-tools.html`, look in `assets/css/asana-tools.css`). Old pictures in `assets/asana-tools/` deleted. | The screenshots looked blurry and did not show what a tool does. |
| Each tool shows its real app icon in the list, on its card and in "Use them together". Yellow always marks what the tool did. | So you recognise a tool everywhere on the page. |
| A scene plays once when it comes into view, and again on hover or keyboard focus. The paths in "Use them together" draw step by step (`assets/js/asana-tools.js`). With reduced motion or without JavaScript the finished picture shows. | Shows the work in 3 seconds, without endless movement. |
| "See the guide" is a second button. | It was easy to miss. |
| Links to Audit, Bulk and Reports use `audit.`, `bulk.` and `reports.klarityops.com`. | Their new addresses. |

---

## 31 December 2026: Tools for Asana page

| What changed | Why |
|---|---|
| New page `/asana-tools` (`asana-tools.html`, `assets/css/asana-tools.css`, pictures in `assets/asana-tools/`): which tool to pick, a card per tool, three made-up examples that use several tools together, what is safe, short questions. | The tools and their guides were not linked from the website. |
| Cascade, Audit and Inbox Sweep can be opened. Bulk and Reports are marked "In private testing", with only the guide and an email link. | Only our team can sign in to those two today. When one opens, take its name out of `data-testing` on `<main>` in `asana-tools.html`: its labels and buttons switch by themselves. |
| `cascade.html`: "Request pilot access" is now "Open Cascade", with a link to the guide. | Cascade is open to everyone and free for one project. |
| Linked from the Free tools menu, the phone menu and the footer on every page except the Inbox Sweep pages, from a section on `tools.html` and a line under the questions on `asana.html`. | So people find it. |

---

## 31 December 2026: the free offer is called Free Ops Audit

| What changed | Why |
|---|---|
| "Free Loom" and "free systems audit" now read "Free Ops Audit" on every page, button and form. | One name for the free offer, the same as our posts. |
| The buttons on the Inbox Sweep and Cascade pages open the short form instead of the call booking page. | The audit needs no call. |
| The form still stores `Free Loom` as the offer value (`assets/js/site.js`). Links with `offer=Free Ops Audit` work too. | The leads sheet and past leads keep matching. |
| The form header changes with the choice: "Get your Free Ops Audit" or "Book your free call". | It said "Book your free call" even when no call was asked for. |

---

## 30 December 2026: Rule book button name

| What changed | Why |
|---|---|
| The rules guide and the two popup pictures on the product page say "Rule book", not "Open rule book". | It has to match the button in the extension. |

---

## 28 December 2026: shorter Inbox Sweep access form

| What changed | Why |
|---|---|
| Only email and role are required. First name, company and team size are optional, and role moved up next to email. | Fewer required fields means fewer people give up before they install. |
| The Inbox Sweep privacy policy says those three are stored only if added. | It has to match the form. |

---

## 28 December 2026: Inbox Sweep rule guides

| What changed | Why |
|---|---|
| New page `/inbox-sweep/rules`: 8 short guides with pictures, 6 rules to copy, and which rule wins. Pictures are in `assets/sweep-rules/`. | People asked how to set up rules. The extension links here from 1.1.8, so keep this address and the `#examples` and `#team` links working. |
| The product page links to it from the "For teams" section. | So people can see how rules work before they install. |

---

## 28 December 2026: Inbox Sweep policy matches 1.1.8

| What changed | Why |
|---|---|
| The policy names every app detail feedback can include, and the last run result kept in Chrome. | It has to match the extension before 1.1.8 goes to the store. |

---

## 28 December 2026: Inbox Sweep feedback form in the privacy policy

| What changed | Why |
|---|---|
| The Inbox Sweep policy describes feedback as a form with a Send button: what is sent, where it is kept, and how to have it deleted. | From version 1.1.8 the extension has its own form instead of opening an email draft. |
| "Your data" on the product page says what we get: the access form and any feedback you send. | It has to stay true once feedback is sent from the extension. |

---

## 28 December 2026: the form database stays awake

| What changed | Why |
|---|---|
| A small job reads from the form database three times a day (`.github/workflows/keep-database-awake.yml`). It never writes. It fails, and GitHub emails, when the database does not answer. | Supabase pauses free projects after about a week of low activity. It had paused, so forms relied on their backup copy. |

No page changed. If this repository gets no commits for 60 days, GitHub turns scheduled jobs off: switch it back on under Actions.

---

## 28 December 2026: Inbox Sweep, after the form

| What changed | Why |
|---|---|
| The done screen shows three steps: add, pin, open your Asana Inbox. | People had a button and no idea what came next. |
| On phones and in other browsers, it says where to open it, with Copy link and Email it to myself. | The extension only installs in Chrome on a computer, so the old button was a dead end there. |
| A save that takes longer than 8 seconds moves on to the backup copy. | Nobody waits on a slow database. |
| Ready for a welcome email. Off until `WELCOME_EMAIL_URL` is set in `assets/js/inbox-sweep.js`. | The page only mentions an email when one is sent. |

---
- The intro line asking for details no longer stays on screen after the form is sent.
- Copy and mail icons added to the icon set. The second headline on the product page no longer repeats the first.

## 28 December 2026: privacy and form safety

| What changed | Why |
|---|---|
| Clarity and the Meta Pixel load only after the visitor presses Accept. "Cookie settings" in the footer reopens the choice. | Visitors decide before anything tracks them. |
| New page `/privacy`, linked in every footer and under every form. | The site collects form details, so it needs its own policy. |
| "We never share your details" is now a link to the policy. | We use other companies to store and book, so the old line was not accurate. |
| Inbox Sweep policy covers the uninstall page, where forms are stored and for how long. | It has to match what the pages do. |
| The Supabase client is served from this site (`assets/js/vendor`). | One less outside script. |
| Inbox Sweep forms keep a backup copy if the main save fails. | No sign up gets lost. |
| A tagged link replaces all earlier campaign tags. | One lead no longer mixes two visits. |
| Spam trap on the booking, template and guide forms. Basic browser protection headers. www goes to klarityops.com. | Standard hygiene. |

**Expect lower numbers in Meta and Clarity:** they now count only visitors who accept.

To update the Supabase client: put the new file in `assets/js/vendor` and change `SRC` in `assets/js/core.js`.

---

## 27 December 2026: pictures, icons and motion

Rule for motion: it plays once, explains something, and stops. People who turn on "Reduce motion" see the finished picture straight away.

| Where | What changed | Why |
|---|---|---|
| Hero cards | The review cards and the badge arrive once instead of floating all the time. | Constant movement competed with the video. The top review card also sits above the video now, so it never covers a graphic. |
| The problem | Each small picture plays its problem: requests pile up, the handoff breaks, questions stack, work stops while you are away. | A picture that shows the problem is quicker to understand than a still one. |
| How it works | The text of a step moves in when you choose it. | It answers the click. |
| Proof and Case studies | The case pictures are now drawn on the page and play their story: the meeting is crossed out, three teams join into one line, work passes each check. | They were flat images. Now they are sharp on every screen. |
| Founder | The three facts count up. | A small sign that the numbers matter. |
| Pricing | The badge is stamped on and the list of the 30 day build is ticked off. | It draws the eye to the main offer once. |
| Last booking box | The three photos step in, then the yellow full stop lands. | The page closes with the people behind it. |
| Icons, all pages | Typed arrows and stars are now drawn icons, and arrows move slightly on hover. | Typed symbols look different on every device. |

To animate something new: put `data-play` on the block, one of `m-up`, `m-pop`, `m-draw` or `m-x` on its parts, and `--t` for the start time in milliseconds. The styles are at the end of `assets/css/site.css`.

---

## 27 December 2026: client logos run again

| What changed | Why |
|---|---|
| The client logos move again, a little faster than before, with a much thinner fade at the edges. | The earlier release today stopped them so that none was faded. The owner prefers them moving, and the thin fade keeps them readable. |

---

## 27 December 2026: faster site, fixed sections

Goal: load faster and fix weak spots in the design. The look, the sections, the offers and the prices stay the same.

### Homepage, section by section

| Section | What changed | Why |
|---|---|---|
| Hero, computer | Larger video. Highlighted headline lines start on the same edge as the others. | The video is the strongest part of the hero. Wrapped highlighted lines were pushed a little to the right. |
| Hero, phone | Order is now tag, headline, video, description, buttons. | Visitors see the founder before the long text. The booking button still fits on the first screen. |
| Hero, phone | The yellow "9 figure" badge is hidden. | The line above it says the same thing. |
| Client logos | On wide screens they stand still, with no fade at the sides. | The strip moved and faded, so logos at the edge were half invisible. All five fit without moving. |
| The problem | Each card starts with a small picture of the problem in place of an icon. Text is left aligned. The blue tint on the first card is gone. | Icons did not explain anything, centred paragraphs are harder to read, and the tint suggested one card mattered more. |
| How it works | The coloured bars under the text are gone. Less empty space above. | The bars had no meaning. Two white sections in a row had a double gap. |
| Proof | The two numbers under each case are replaced by one sentence. Larger titles. | "8 hrs" appeared twice on the same card, once in the picture and once below it. |
| Proof, phone | Smaller client logos on the pictures. | The logos covered words inside the pictures. |
| Founder | Three facts added: 6+ years in operations, 35+ brands, 4x Asana certified. | Half of the text column was empty, and these facts support the story. |
| Pricing | The 30 day build card is wider than the others. The "day 30" badge no longer touches the next card. | Its longer list made the other three cards tall and mostly blank. |
| Pricing, phone | All four prices are stacked. | Three of the four were hidden behind a swipe. |
| Guarantees | Number and promise are on one line. | Shorter and quicker to read. |
| Free templates | On a computer, the card shows two real pages of the scorecard. | Visitors can see what they get before they open it. |
| Questions | The first answer is open. The button keeps its square shape and only the plus turns. | The whole button used to turn and looked like a tilted diamond. |
| Last booking box | The small line is lighter in colour. No single word is left alone on the last line. | The small line was hard to read on navy. |

### All pages

| What changed | Why |
|---|---|
| The booking bar on phones appears again. | A script looked for a button where the bar has a link, so the bar never showed. |
| Sections appear just before they scroll into view, and anything already passed is shown. | A fast scroll could leave blank areas. |
| Supporting text is darker and small text is larger in several places. | Light grey small text was hard to read. |
| The booking box has a gap above it on the FAQ, Asana and Team pages. | It touched the coloured section above. |
| Inbox Sweep fits the phone screen. | Long example rows made the page wider than the phone. |

### Speed

| What changed | Why |
|---|---|
| Our own small icon file (15 KB) replaces the full icon library (358 KB). | The site uses only a small part of the library. |
| The form library loads when someone first uses a form. | Most visitors never open a form, so they should not wait for it. |
| Scripts no longer block the page while it loads (`defer`). | The headline waited for them. |
| Meta Pixel and Clarity start 1.5 seconds after loading, or at the first interaction. | They kept the phone busy while the page was drawing. Events that happen earlier are queued and sent later. |
| Videos are compressed, and phones get a smaller hero video. The hero video starts after the page has loaded. | The hero video went from 23 MB to 12 MB, and to 4 MB on phones. |
| Pictures are saved as WebP, with small versions of the team photos for small circles. | Smaller files with the same look. |
| Browsers keep images, fonts and videos stored (`vercel.json`). | Returning visitors do not download them again. |
| 639 unused style rules and the scripts of removed sections are deleted. | Less to download, and easier to maintain. |

Local phone test (Lighthouse, middle of three runs, before the last section fixes):

| | Before | After |
|---|---|---|
| Score | 66 | 81 |
| Main content visible | 5.0 s | 2.8 s |
| Page looks fully drawn | 1.9 s | 2.6 s |

The last row got slower.

### Good to know

- **Tracking:** a visitor who leaves within about 1.5 seconds without touching the page may not be counted by Meta or Clarity.
- **New icons:** an icon that is not in the `ICONS` list in `assets/js/core.js` will not show. Add it there first.
- **Unchanged on purpose:** form fields, offer names, booking links, database tables and tracking event names.
- **Not used:** a full restyle was tried and rejected, because it changed the style without improving the page.
- This release includes the work from pull request 14.

### Where the code is

- Section fixes: end of `assets/css/site.css`, under "Polish pass" and "Section fixes".
- Phone booking bar, scroll reveal and video start: the main script in `assets/js`.
- Icons and form loading: `assets/js/core.js`.

---

## 25 December 2026: social links and new founder photo

| What changed | Why |
|---|---|
| LinkedIn and Instagram links added. | Visitors had no link to the company pages. |
| New photo of Hasan, on the same background as the rest of the team. | The team photos now look like one set. |

---

## How to publish

1. Merge the change to `main`.
2. Export `main` to an empty folder and deploy that folder to the `klarityops` project with the Vercel CLI. Pushing to `main` does not publish the site by itself at the moment.
3. Check the live homepage, one form page and a phone view.
4. To go back, promote the previous deployment in Vercel.
