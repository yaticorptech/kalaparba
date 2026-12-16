# Kala Parba 2027 website

Site for Kala Parba, the art, sculpture, literature and cultural fair run by
Sharadhi Prathishtana (R), Mangaluru. 8, 9 and 10 January 2027 at Kadri Park.

The project is two separate parts, deployed separately:

| Folder | What it is | Deployed on |
| --- | --- | --- |
| `frontend/` | The website: React + Vite + Tailwind v4, English and Kannada (toggle in the header, or `?lang=kn` in the link). The public site, the policy pages and the organisers' page. | Vercel |
| `backend/` | The application server: a small Node (Express) program that stores artists' applications and photographs and talks to Razorpay. It answers only under `/api`. | Railway |

Neither folder imports from the other. The website finds the server through one setting,
`VITE_API_URL`; the server lets the website in through one setting, `CORS_ORIGIN`.

## Run on your own computer

Needs Node 22.13 or newer.

```bash
npm run setup                          # installs both folders (once)
cp backend/.env.example backend/.env   # then set ADMIN_USER, ADMIN_PASSWORD and SESSION_SECRET
npm run server                         # application server, http://localhost:8200 (restarts itself when its code changes)
npm run dev                            # the site, http://localhost:5200 (in a second terminal)
npm test                               # server tests
npm run build                          # builds the site into frontend/dist
```

Those are shortcuts; the same commands work inside each folder (`cd frontend && npm run dev`,
`cd backend && npm run server`). On your own computer nothing needs to be set for the two to
find each other: the site forwards `/api` to the server on port 8200.

Without the server the site still works; the small **Apply now** button in the header and the
deadline strip is hidden, and the two **Register now** buttons dial the organisers.

## Online applications and payment

An artist presses **Participate in competition** (or **Apply now** in the header), which leads to the two competition panels, presses **Register now** in one of them, fills in three steps (details, artwork photographs,
review), and pays. The application is complete only when the fee is paid: there is no "pay
later". Only then do they get a reference such as `KP27-GDEQLR`, and with that reference and
their mobile number they can come back through **Already applied? Check your status** to see the
jury's decision. If the payment does not finish, the same screen offers the Pay button again, and
so does the form when it is opened again later on the same device; there it also offers **Fill in
a new application**, for another artist on that device or to begin again. An attempt that is never
paid shows to the organisers as **Payment not completed** and does not stop the artist from
applying afresh.

- **Fees and deadline**: `applicationFee` (senior category, 18 and above), `juniorFee` (junior
  category, 10 to 17), `mehendiFee` (the Mehendi competition, below), `stallFee` (a stall, below), `applyDeadline` and `mehendiDeadline` (the Mehendi competition's own last date). They are written in **two** places, because the two
  parts are deployed separately: `frontend/src/data/site.js` (what the site shows) and
  `backend/settings.mjs` (what the server charges and enforces). Change both together and
  deploy both; `npm test` fails while they disagree. The server refuses applications after the deadline.
- **Form wording, English and Kannada**: `frontend/src/data/apply-form.js`.
- **Rules the server enforces**: 10 or older (the date of birth sets the category and the fee:
  junior for 10 to 17, senior for 18 and above), JPG/PNG/WebP photographs of up to 10 MB
  each (one to three, each with a medium, for seniors; one painting in any medium for juniors), an Indian mobile number, one paid application per mobile number. Photographs are shrunk in the browser before upload.
- **Which competition the form opens for**: each competition's own **Register now** button opens
  the form already set to that competition (senior or junior), showing its fee from the start. The
  date of birth is still asked, to confirm the age: if it belongs to the other competition the form
  says so and offers a button to switch. No other button opens the form: **Apply now** in the
  header and in the deadline strip, like **Participate in competition**, only leads to the panels.
- **Each competition has its own address, for advertisements and shared links: `/senior` and
  `/junior`.** Opening one shows the website with that competition's form already open; closing
  the form leaves the visitor at that competition's details. Pressing **Register now** on a panel
  puts the same address in the address bar, and closing the form puts `/` back. Tracking tags after
  a `?` are kept (`/senior?utm_source=...`). On Vercel the two addresses are rewrites in
  `frontend/vercel.json`.
- Other links that open the windows directly: `/?apply=form` (the date of birth picks the competition) and `/?apply=status`. The older `/?apply=form:senior` and `/?apply=form:junior` still work.
- No email or SMS is sent. The reference is shown on screen and the artist is told to keep it.

### The participation e-certificate

As soon as the fee is paid, the receipt screen shows the artist's **participation e-certificate**
(senior and junior alike), with **Download certificate (PDF)** and **Save as image**. The same
certificate is there again any time under **Already applied? Check your status**, for every paid
application (including one the organisers marked as paid by hand).

- It is drawn in the artist's own browser from what the server says about the application: the
  name as typed on the form, the category, the application number and the day the fee was paid.
  Nothing is stored for it, so there is nothing to keep in step.
- The design and its wording (English) are in `frontend/src/apply/certificate.js`; the panel
  around it is `frontend/src/apply/CertificatePanel.jsx`, and its labels (English and Kannada) are
  under `certificate` in `frontend/src/data/apply-form.js`.
- Its heading is the Kala Parba logo as the organisers drew it (the name in Kannada and English with
  the emblem): `frontend/public/brand/kala-parba-logo.png`, cut from their Photoshop file. The white outline
  around its lettering has been taken off so that it sits cleanly on the certificate's cream paper;
  for a dark background, start again from the Photoshop file.
- At the top it carries the Sharadhi Prathishtana seal on the left and, in a row on the right, the
  Government of Karnataka seal, the Karavali Utsava logo and the S. L. Shet Jewellers & Diamond
  House logo (`karnataka-seal.png` is from a small picture, and `karavali-utsava.png` is the logo
  dated 2025: replace them when the organisers have better ones), and the president's stamp with signature at the foot
  (`frontend/public/brand/president-stamp.png`, `sl-shet.png`); it also gives the organisers'
  phone number for checking an application number, and has the Yaticorp wordmark, small, in the
  bottom left corner (`yaticorp.png`, its white lettering turned dark for the cream paper). If the
  stamp cannot be loaded, no certificate is drawn. A practice payment (`PAYMENT_MODE=test`, no money taken) gets the word
  PRACTICE across the sheet.

### Registering for the record event

The **Be part of the record** block in the Golden Book of World Records section has three cards:
**For Students**, **For School / Institution** and **For Art Teachers**. Each opens a short, free
form (no payment, so it works even while Razorpay is switched off) and gives a number such as
`GB27-NM55NT`. The registration has an address of its own for posters and shared links,
`/record`: the address bar shows it whenever the registration is open, whichever card or link
opened it, and goes back to `/` when it closes. Only students of classes 3 to 12 take part
(the form offers those classes and the server checks the same).

- A student gives their name, class (3 to 12), school, a parent or guardian's name, a mobile
  number and the city. A school or institution gives its name, address, the teacher in charge,
  a mobile number, the city and how many students it is bringing. An art teacher gives their
  name, where they teach, a mobile number, the city and the number of students. Email is optional.
- **Colours and brushes**: every form asks who brings their own, so the organisers know how many
  sets to keep ready. A student answers **Yes** or **No**; a school or an art teacher types how
  many of their students will bring them (0 up to the number of students). The organisers'
  **World record registration** page adds it up (students bringing their own, students to be
  given them at the venue) and the spreadsheet has both numbers for every registration.
  Registrations made before the question existed are counted as "not asked".
- **Last date**: `recordDeadline`, written in both `frontend/src/data/site.js` and
  `backend/settings.mjs` (the test fails while they disagree). `recordPlaces` (1,400) in
  `backend/settings.mjs` is what the organisers' screen counts against; the server does not
  stop registrations when it is passed.
- Registering twice with the same type, mobile number and name gives the earlier number back
  instead of a second entry.
- Each card, the form and the confirmation screen show what that group receives (the participant
  certificate with a medal / badge, the institution's certificate with a memento, the mentor and
  guide certificate): `award` and `awardNote` under `kinds` in `frontend/src/data/record-form.js`.
- Wording, English and Kannada: `frontend/src/data/record-form.js`. The form is
  `frontend/src/record/RecordFlow.jsx`; the block on the page is in `frontend/src/sections/Record.jsx`.
- Links that open the form directly: `/?apply=record`, or `/?apply=record:student`,
  `/?apply=record:institution`, `/?apply=record:teacher`.

### The Mehendi competition

A competition of its own, beside the art competition: mehendi artists of any age register online
and pay a registration fee (`mehendiFee`, ₹350). It has its own block on the page, after the art
competition (`frontend/src/sections/Mehendi.jsx`), and its registration has the address `/mehendi`
for posters and shared links (also `/?apply=form:mehendi`). The form itself is shared with the
Rangoli competition: `frontend/src/apply/CompetitionForm.jsx`.

- **The form** is one screen: name, date of birth, mobile number, email, city and state. There is
  nothing to upload. Then the fee is paid exactly as an art entry's is, and the artist gets a
  registration number such as `MH27-5PK3ZA`. With that number and their mobile number,
  **Check your status** shows that they are registered. There is no e-certificate for it: the page
  says a certificate will be provided, and the organisers give that one themselves.
- **On the server** a registration is an application of the category `mehendi`, so payments, the
  Razorpay webhook, the status check and the spreadsheet all work as they do for the art
  competition. Any age is accepted; one paid registration per mobile number. The same person may
  also enter the art competition: the two are counted apart.
- **Organisers** see Mehendi registrations on the **Applications** page, under their own
  **Mehendi competition** button and marked **Mehendi** in the list. They have no artworks and no
  jury decision; the decision buttons are there only for the organisers' own records.
- **Last date**: its own, `mehendiDeadline` (6 January 2027), later than the art competition's.
  Like the fees it is written in `frontend/src/data/site.js` and `backend/settings.mjs`; the day as
  the card words it is `deadline` in `frontend/src/data/mehendi.js`, and the terms page names it too.
  After the art competition closes, the Mehendi card and its form at `/mehendi` go on working.
- **What to bring**: artists bring their own mehendi cones. The card on the page, the form and the
  receipt after payment all say so.
- **Day and time**: Sunday, 10 January 2027, 2:30 to 4:00 PM, at Kadri Park. The card on the
  page, the form and the receipt name it, and it is a line of Sunday's programme
  (`frontend/src/data/programme.js`).
- **Prizes**: cash, ₹3,000 for 1st place, ₹2,000 for 2nd and ₹1,000 for 3rd, the same as the
  Rangoli competition's (`venuePrizes` in `frontend/src/data/mehendi.js`; the terms page names
  them too).
- **Still to come from the organisers**: the guidelines. The page says they will be shared
  shortly. Wording, English and Kannada: `frontend/src/data/mehendi.js`.

### The Rangoli competition

Another competition of its own, after the Mehendi one on the page
(`frontend/src/sections/Rangoli.jsx`). **Registration is free**, and **rangoli of gods or
goddesses is not allowed**. Its registration has the address `/rangoli` for posters and shared
links (also `/?apply=form:rangoli`).

- **The rule is put as a polite request ("We kindly request you not to draw…"), four times**, so nobody registers without seeing it: beside the heading on
  the page, in the facts on the card, in a box on the form just above the box the artist ticks
  (whose wording also promises it), and as the first step on the receipt. Its wording is `rule`
  in `frontend/src/data/rangoli.js`.
- **The form** asks the same as the Mehendi form (name, date of birth, mobile number, email, city
  and state). There is no payment step: sending the form completes the registration and shows a
  number such as `RG27-5PK3ZA`. **Check your status** shows it with the mobile number.
- **On the server** it is an application of the category `rangoli` with nothing to pay: it is
  saved as complete at once, marked as paid through `free` with an amount of 0. Because no money
  is involved it stays open while payments are switched off (`PAYMENT_MODE=off`), until
  `applyDeadline`. Any age is accepted; one registration per mobile number, counted apart from the
  art and Mehendi competitions.
- **Organisers** see Rangoli registrations on the **Applications** page under their own
  **Rangoli competition** button, marked **Rangoli**. They are left out of the **Payments** page
  and of the "fees paid" numbers, since there is no fee.
- **Prizes**: cash, ₹3,000 for 1st place, ₹2,000 for 2nd and ₹1,000 for 3rd, the same as the
  Mehendi competition's (`venuePrizes` in `frontend/src/data/mehendi.js`).
- **Still to come from the organisers**: the day and time and the rest of the guidelines. The
  page says they will be shared shortly.

### Booking a stall

A stall at Kadri Park for all three days, **for mehendi artists to showcase their mehendi art**
(the heading, the card, the form and the terms page say so): a space with one table and one chair (the organisers
put up no stall structure, and the page says so), with breakfast, lunch and evening tea, for the stall fee (`stallFee`, ₹3,000). It has its own block on the page, after the
Rangoli competition (`frontend/src/sections/Stall.jsx`), and its form has the address `/stall`
for posters and shared links (also `/?apply=form:stall`).

- **The form** is the one the Mehendi and Rangoli competitions use
  (`frontend/src/apply/CompetitionForm.jsx`), with two differences set out under `form.ask` in
  `frontend/src/data/stall.js`: it asks for the **stall or business name** and **what the stall
  will offer**, and it does not ask for a date of birth. Then the fee is paid exactly as an art
  entry's is, and the booking gets a number such as `ST27-5PK3ZA`. **Check your status** shows
  it with the mobile number. There is no e-certificate for it.
- **On the server** a booking is an application of the category `stall`: the stall's name is kept
  in `business`, what it offers in `bio`, and `dob` is left empty. Payments, the Razorpay
  webhook, the status check and the spreadsheet work as they do for everything else. One paid
  stall per mobile number, counted apart from the competitions.
- **Organisers** see stall bookings on the **Applications** page under their own **Stall
  bookings** button, marked **Stall**, with the stall's name and what it offers on the booking's
  own page. The spreadsheet has the name in its last column, **Stall or business name**.
- **Last date**: the same `applyDeadline` as the art competition. The page says stalls are
  limited, but the website does not count them: when they are all taken, change the wording or
  the last date.
- Wording, English and Kannada: `frontend/src/data/stall.js`.

### Policy pages

A payment provider checks that the site has these before it allows live payments. Each has its
own address: `/terms.html`, `/privacy.html`, `/refund.html`, `/shipping.html` and `/contact.html`.
They are linked from the footer, and the payment step of the form links the terms and the refund
policy.

- **Wording, English and Kannada**: `frontend/src/data/policies.js`. Fees and the phone number are read from
  `frontend/src/data/site.js`. The page itself is `frontend/src/policies/PolicyPage.jsx`.
- **Contact email and postal address**: `email` and `address` in `frontend/src/data/site.js`. The
  address is filled in and also shows in the footer. The email is still empty, so the pages do
  not show an email line yet.
- The fee is non-refundable (decided by the organisers); the exceptions are listed on the refund page.
- The policies are plain-language text written from how the site works, not legal advice. The
  organisers should read each page before the site goes live.

### Payment modes

The server prints the mode when it starts.

| Mode | When | What artists see |
| --- | --- | --- |
| `test` | No Razorpay keys, not in production | A clearly labelled practice screen. No money moves. |
| `razorpay` | `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set | Razorpay Checkout (UPI, card, net banking). |
| `off` | Production without keys | No **Apply now** button; **Register now** dials the organisers. The form will not accept applications. |

To take real payments:

1. In the Razorpay dashboard create API keys and give them to the server as `RAZORPAY_KEY_ID` and
   `RAZORPAY_KEY_SECRET` (Railway's Variables tab; `backend/.env` on your own computer). Use the
   `rzp_test_...` keys first and pay with Razorpay's test cards.
2. Add a webhook for the `payment.captured` and `order.paid` events pointing at the **server's**
   address, not the website's: `https://<your-railway-address>/api/webhooks/razorpay`. Put its
   secret in `RAZORPAY_WEBHOOK_SECRET`.
   The webhook records a payment even if the artist closes the browser before returning to the site.
3. Restart the server. Swap to the `rzp_live_...` keys when the test payment works.

With `rzp_test_...` keys the server says "Razorpay with TEST keys" when it starts and the
organisers' page shows a **Razorpay test keys** badge, so nobody opens applications on practice
keys by mistake. Payments made with test keys are still listed as paid through Razorpay; delete
those practice applications before the real ones begin.

The Razorpay window has been exercised with test keys (order, test net-banking payment, signature
check, "Application received"). The webhook has not, since Razorpay cannot reach a server on your
own computer; it is covered by `npm test` against a stand-in, like the rest.

### Organisers' page

`/admin` on the website (in development `http://localhost:5200/admin`). The user ID and password are the server's
`ADMIN_USER` and `ADMIN_PASSWORD` settings (capitals in the user ID do not matter). Without `ADMIN_USER` the
password alone signs in; without `ADMIN_PASSWORD` the page stays locked. The eye in the password
box shows what was typed.
It is an admin panel with a sidebar and five screens (the address after the `#` says which,
so the browser's back button works):

- **Overview**: four headline numbers, applications over time (per day, running total, or as
  a table), fees collected, the decision split, and bars for medium, age and state, then the
  latest applications and who is still waiting to pay. Every number tile, bar, block and day
  is a button: press it and the whole screen narrows to that slice; press it again, or the
  chip above, to undo.
- **Applications**: every application in a sortable table, with tabs for the decision,
  filters for fee, medium and dates, and 20 to a page. The search box in the top bar looks
  through names, references, phone numbers and cities.
- **Payments**: money collected online and paid to the organisers directly, what is still to
  come, each payment received, and the artists yet to pay with a button to call them.
- **Record event**: how many students are registered against the 1,400 places, the split
  between individual students, schools and institutions, and art teachers (press a tile to see
  only that kind), and everyone registered with a phone number to call. On this screen the
  search box looks through these registrations and "Download spreadsheet" exports them
  (`kala-parba-record-event.csv`).

Opening an application (from any screen) shows the artworks; records the decision (to
review, selected, not selected), which the artist then sees in their status; keeps a private
note; and marks a fee as received directly. "Download spreadsheet" exports everything as a
CSV. The panel reloads its numbers by itself once a minute. Days are counted in Indian time.

The code is in `frontend/src/admin/`: `Admin.jsx` (sign-in, sidebar, top bar), `Overview.jsx`,
`Applications.jsx`, `Payments.jsx`, `RecordEntries.jsx`, `Detail.jsx`, `Table.jsx`, `charts.jsx` (plain HTML, CSS
and SVG, no chart library) and `shared.jsx` (labels, filters, button and card styles).

### The launch screen

Before the website is launched, the organisers can cover it with a launch screen: a ticking clock
in the site's colours, with a countdown, that every visitor sees instead of the website. It is
controlled from **Launch screen** in the organisers' page:

- **Show the launch screen** switches it on and off.
- **Launch date and time**: the clock counts down to that moment and the website opens by itself.
  Left empty, the screen says "Launching soon" until someone presses Launch now.
- **Launch now** is for a launch ceremony: every launch screen that is open plays the last minute
  together and the website opens one minute after the press.
- **The last minute** (after Launch now, or before a set time): until then the dial is a plain
  clock. Then the second hand goes round once from 12 and uncovers five of the fair's events, the
  National Art Competition first, an equal slice of the dial each: a photograph cut like a slice
  of pie with the event's name written round its outer edge. As each one's turn begins its name
  also appears in large letters beside the clock, with a soft ding. The last ten seconds are
  counted in the middle, and "We are live!" is shown with the fair's dates and venue. The events and their names are `events` in `frontend/src/data/launch.js` (add or
  remove one and the dial divides itself again); their photographs are the highlights'
  photographs in `frontend/src/data/curation.js`.
- **Open the guest's button** fills the screen with one big Launch button for the guest of honour
  (`/admin.html#/launch/guest`, signed-in organisers only). The press does what Launch now does,
  and the countdown and then the website follow on that same screen. Because the press is a tap,
  the sound plays there without asking. It needs the launch screen switched on; the Organisers
  button in the corner leaves it.
- **Ticking sound** adds the tick, a ding as each event is uncovered, a drum under the last ten seconds and a
  fanfare as the website opens. It plays by itself:
  nothing on the screen asks for it. A browser stays silent until the page has been touched once
  (that is the browser's rule, not ours), so where it is not allowed straight away the sound begins
  at the first tap, click or key press anywhere. At a ceremony the guest's press of the Launch
  button is that touch; on any other big screen, click it once beforehand. The speaker button in
  the corner shows whether the sound is on.
- Three links let the organisers look first: the launch screen (`/?launch=preview`), a rehearsal
  of the last minute (`/?launch=final`), and the website behind the screen.

Open pages ask the server every five seconds, so a change reaches them without a refresh. The
setting is kept in the database (`site_settings`), not in `.env`. The screen is a curtain over the
pages, not a lock: the organisers' page, the policy pages and the server keep working behind it.
While the website waits for the server's answer on a first visit it shows a dark page (at most
3.5 seconds if the server cannot be reached). The code is in `frontend/src/launch/`, the words in
`frontend/src/data/launch.js`.

### Where applications are kept

**On the live server: MongoDB.** When `MONGO_URI` is set (it is, on Railway), applications,
record event registrations and the launch settings are kept in the MongoDB database that
connection string names (`kalaparba` on the Atlas cluster), in the collections `applications`
(each with its photographs' details inside it), `record_entries` and `site_settings`.

- The first time the server starts with `MONGO_URI` and finds MongoDB empty, it copies
  everything from the SQLite file it used before (`kalaparba.db` in the data folder) and says so
  in its start-up lines. It does this once; the file is left as it was, as a backup.
- If MongoDB cannot be reached, the server refuses to start instead of quietly writing to the
  file again, so applications are never split between two places. In MongoDB Atlas, **Network
  Access** must allow connections from anywhere (`0.0.0.0/0`), because Railway's address changes.
- The connection string contains the database password: it is a secret, like the Razorpay keys.
  It lives in Railway's Variables only. Do not put it in `backend/.env` on your own computer,
  or your practice applications would go into the live database.

**On your own computer: a file.** `backend/data/` (ignored by git) holds `kalaparba.db`, a
SQLite file with the same things in it, so nothing needs installing or signing up for.

**The photographs** are not in either database: they are files in
`uploads/<reference>/1.jpg`, `2.jpg`, `3.jpg` in the data folder. On Railway that folder is the
volume that `DATA_DIR` points at, so the volume is still needed.
**Back the data folder up** (and use Atlas's own backups for MongoDB).

`backend/store.mjs` holds both ways of storing; the rest of the server does not know which one
it is using. `npm test` runs on the SQLite file; `TEST_MONGO_URI=mongodb://localhost:27017 npm test`
runs the very same tests against a MongoDB of your choice (each test in a throwaway database of
its own; never point it at the live cluster).

These are the applicants' own uploads; the site's photographs still come only from Google Drive.
Once "Photographs in Google Drive" (below) is set up, the uploads are moved to Drive and this
folder holds only the database and the photographs still waiting to go.

### Photographs in Google Drive

The server can keep the artwork photographs in a Google Drive folder instead of on its own disk.
It is off until set up, and worth setting up before applications open: Railway's Hobby plan
allows 5 GB per volume, and a thousand photographs as artists upload them (up to 10 MB each) can
need more than that.

- A photograph is saved on the server first, as always, so an artist never waits for Google and
  an application is never refused because Drive could not be reached. A moment later, in the
  background, it is sent to Drive. The server then asks Drive what it holds, and only when that
  is the very same file is the server's own copy removed. The volume therefore stays nearly
  empty, and Drive holds the original files at full quality.
- Whatever is not in Drive yet waits on the server and is tried again by itself (after a minute,
  then at longer intervals, and whenever the server starts).
- In Drive, each application has its own folder inside the main one, named
  `KP27-7QX4MB Asha Rao (senior)`, holding `1 Monsoon at Malpe.jpg` and so on. Every application
  gets one as soon as it is submitted, whether or not the fee has been paid yet.
- Photographs received before Drive was set up are moved too, the next time the server starts.
- The organisers' page works as before: it shows a photograph from the server while it is still
  there and from Drive afterwards. The side menu shows the state under **Photographs in Drive**
  (how many are in Drive, how many are waiting, and why if something is wrong). Each
  application's screen has a link to its folder, and the spreadsheet export has a column with it.
- The folder is private to the Google account that set it up. Share it with the jury from Drive
  (as viewers, so nothing is deleted by accident). You may rename or move it.
- **Drive holds the only copy.** A photograph deleted there is gone from the organisers' page too;
  Drive keeps deleted files in its bin for 30 days. The applications themselves are in the
  database (MongoDB on the live server), which has its own backups.

To set it up (once, about ten minutes):

1. At [console.cloud.google.com](https://console.cloud.google.com) create a project and enable
   **Google Drive API** (APIs & Services > Library).
2. **Google Auth Platform > Audience**: user type **External**, then press **Publish app** so the
   status is **In production**. Left in "Testing", Google ends the permission after seven days and
   the copying stops. The app asks only for the permission to manage the files it creates itself,
   which Google does not require a review for.
3. **Google Auth Platform > Clients > Create client**, application type **Desktop app**. Put its
   Client ID and Client secret in `backend/.env` as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
4. In `backend/` run `npm run drive-setup`, open the address it prints, and sign in with the
   Google account whose Drive should hold the photographs. It makes the folder
   "Kala Parba 2027 artwork photographs" and writes `GOOGLE_REFRESH_TOKEN` and `DRIVE_FOLDER_ID`
   into `backend/.env`.
5. Restart the server. On Railway, add the same four variables (the script prints them) and
   redeploy.

These four values are secrets, like the Razorpay keys: keep them out of git and out of messages.
The server can see only what it puts in Drive itself, nothing else in that account.

## Deploying

Do it in this order, because each part needs the other's address.

### 1. The server on Railway (`backend/`)

1. The Railway service is connected to the GitHub repository, branch `main`, with **Root
   Directory** `backend`. Railway builds it from `backend/Dockerfile`. Every push to `main` that
   changes something under `backend/` deploys the server (watch path `/backend/**`, so a change to
   the website alone does not restart it). The health check (`/health`) and the restart policy are
   set in the service's settings; Railway no longer reads `backend/railway.json`.
2. Add a **volume** to the service, mounted at `/data`. The artists' photographs wait there
   until they are moved to Google Drive; without it every deployment would lose them.
3. In **Variables** set:

   | Variable | Value |
   | --- | --- |
   | `DATA_DIR` | `/data` (the volume) |
   | `MONGO_URI` | The MongoDB connection string, database name included (`mongodb+srv://user:password@cluster.../kalaparba`). See "Where applications are kept". |
   | `ADMIN_USER`, `ADMIN_PASSWORD` | The organisers' user ID and password |
   | `SESSION_SECRET` | Any long random text |
   | `TRUST_PROXY` | `1` |
   | `CORS_ORIGIN` | The website's address(es), comma-separated, no slash at the end. See step 3. |
   | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | From Razorpay, when ready |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `DRIVE_FOLDER_ID` | Keeps the photographs in Google Drive instead of on the 5 GB volume. See "Photographs in Google Drive". |

   Do not set `PORT`; Railway provides it. Without Razorpay keys the live server keeps payments
   **off** and the site hides **Apply now**. To rehearse on the live site before the keys
   arrive, set `PAYMENTS=test` (a clearly labelled practice screen, no money moves) and remove it afterwards.
4. Under **Networking** generate a public address, for example
   `https://kalaparba-api.up.railway.app`. Opening it should show `{"service":"Kala Parba application server","ok":true}`.
5. Keep it to one instance: the photographs waiting on the volume cannot be shared between copies.

### 2. The website on Vercel (`frontend/`)

1. The Vercel project is connected to the GitHub repository, with **Root Directory** set to
   `frontend`. Every push to `main` builds and publishes the site; pushes to other branches get
   a preview address. Build settings are in `frontend/vercel.json`.
2. The environment variable `VITE_API_URL` holds the server's Railway address, with no slash at
   the end. It is built into the site, so **redeploy after changing it**.
3. To publish by hand instead of pushing, run `npx vercel deploy --prod` from the project's top
   folder (not from inside `frontend/`, because Vercel adds the root directory itself).

Both are connected to GitHub, so nothing is published by hand: push to `main` and Vercel
publishes the website while Railway deploys the server if `backend/` changed. Do not use
`railway up` any more: the service expects the whole repository, not the `backend/` folder alone.

### 3. Join them up

1. Put the website's address in the server's `CORS_ORIGIN` on Railway, exactly as the browser
   shows it, for example `https://kalaparba.vercel.app`. List every address the site is opened at
   (your own domain with and without `www`), separated by commas. Railway restarts the server.
2. Open the site: the small **Apply now** button should be in the header, and `/admin` should accept the
   password. If the button is missing, check `VITE_API_URL` (and that the site was
   redeployed) and `CORS_ORIGIN` (the server prints the addresses it allows when it starts).
3. Point the Razorpay webhook at the Railway address (see "Payment modes" above).

Vercel preview deployments get a different address each time, so they cannot reach the server
unless that address is added to `CORS_ORIGIN`.

## Being found in search

People search for the name as one word (`kalaparba`, like the address) and as two (`Kala Parba`),
so the home page carries both, and the Kannada `ಕಲಾಪರ್ಬ`:

- `frontend/index.html`: the title and description, the one address for the page
  (`rel="canonical"`, so `www`, `/senior`, `/junior`, `/record` and `?lang=kn` all count as `https://kalaparba.com/`),
  the picture and words shown when the link is shared, and the fair's facts in the form search
  engines read (schema.org: the site's names, the organiser, the event with its dates and place).
  **When the dates, the venue or the deadline change in `src/data/site.js`, change them here too.**
- The few lines inside `<div id="root">` are what a reader that does not run scripts sees (some
  search engines, link previews); the site replaces them as soon as it loads.
- `frontend/public/robots.txt` and `frontend/public/sitemap.xml`: the sitemap lists the home page
  and the policy pages. Its address, `https://kalaparba.com/sitemap.xml`, is the one to give Google
  Search Console. Add a line for any new page.
- `frontend/public/share.jpg` (1200×630, the banner), `favicon.ico`, `icon-192.png` and
  `apple-touch-icon.png` (the emblem) are kept on the site itself, so they do not depend on Google Drive.
- `frontend/vercel.json` sends `www.kalaparba.com` to `kalaparba.com`, so there is one site, not two.
- The organisers' page says `noindex`: it is never listed.

## Photos stay in Google Drive

No image is stored in this project. Every logo and photo is loaded directly from the
organisers' Drive folder by file ID:
https://drive.google.com/drive/folders/1ejHGDpqwZicvBjbzjkl67xsXfgdqUDfd

- The folder must stay shared as **Anyone with the link can view**, or images stop loading.
- After adding or removing photos in the `2025` / `2026` folders, run `npm run sync:drive` inside `frontend/`
  and rebuild. That rewrites `frontend/src/data/drive-manifest.json` (a list of file IDs and names).
- Deleting or replacing a file in Drive changes its ID. If it was a hand-picked photo, update
  its ID in `frontend/src/data/curation.js`.
- The corner of the poster in the top section shows the organiser's seal (`frontend/public/brand/sharadhi-seal.png`)
  and the Kala Parba logo (`assets.emblemColour` in `frontend/src/data/site.js`), with "Sharadhi Prathishtana (R) presents" under them.
- Logos need a transparent background, and Google only keeps that at larger sizes, so logos
  are requested at 900px wide (`TRANSPARENT_WIDTH` in `frontend/src/lib/drive.js`).

## Look and feel

A dark hero, and five theme colours that recolour the whole site. Visitors change the colour by
pressing a dab of paint on the wooden palette in the About section (the choice is remembered on that device).

- Section colours and fonts: the `@theme` block at the top of `frontend/src/index.css`.
- The five theme colours and their names: `PALETTE` in `frontend/src/lib/accent.jsx`.
- A link can open the site in a chosen colour: `?accent=sun`, `flame`, `azure`, `leaf` or `berry`
  (combine with language as `?lang=kn&accent=berry`).
- Visitors who have "reduce motion" switched on get the same page without the animations.
- The painted joins between sections (brush stroke, drips, torn paper) are drawn by
  `node scripts/make-edges.mjs` (run inside `frontend/`), which writes `frontend/src/paint-edges.css`. Change a shape there and re-run it.
- The painter's tools around the page (brushes, palette, pencil, jar, splats, colour swatches) are in
  `frontend/src/components/ArtKit.jsx`. The brush stroke behind highlighted heading words and the splat shapes
  are drawn by `node scripts/make-paint.mjs` (run inside `frontend/`), which writes `frontend/src/paint-shapes.css` and
  `frontend/src/components/paint-shapes.js`.
- On phones there is a bottom bar (`frontend/src/components/BottomNav.jsx`) and, until the deadline, a
  "days left" strip (`frontend/src/components/ApplyStrip.jsx`). Both read the deadline from `frontend/src/data/site.js`.
- The world-record band (`frontend/src/sections/Record.jsx`, copy in `record` in `frontend/src/data/content.js`) shows
  a long illustrated canvas on "Nature and Culture" (`frontend/src/components/LongCanvas.jsx`, drawn in SVG) that
  flows across the full width of the screen in a wave: as the reader scrolls, the brush follows the wave, the
  sketch is painted in and the canvas slides past. The wave is `bend` in that file. Its 1,000 dots colour in the same way
  (`useDrawProgress` in `frontend/src/lib/hooks.js`). The first highlight card links down to it.
- Every "Participate in competition" button (top of the page, phone menu, the prize ticket) and every small
  "Apply now" pill (header, deadline strip) scrolls to the two competition panels (`#competitions`); only the
  "Register now" button in each panel opens the form.
- Highlight photos are picked in `sectionPhotos.highlights` in `frontend/src/data/curation.js`. How each one
  sits in its card (which part shows, how far it is zoomed) is set in `FRAME` in
  `frontend/src/sections/Highlights.jsx`; adjust that when you swap a photo.

## Where to edit

| What | File |
| --- | --- |
| Phone number, dates, map | `frontend/src/data/site.js` |
| Fees and the last date to apply | `frontend/src/data/site.js` **and** `backend/settings.mjs` |
| All text, English and Kannada | `frontend/src/data/content.js` |
| Application form wording | `frontend/src/data/apply-form.js` |
| Three-day programme | `frontend/src/data/programme.js` |
| Which photos appear in each section, press clippings, brochure pages | `frontend/src/data/curation.js` |

`registrationUrl` in `frontend/src/data/site.js` is only a fallback now: if the application server is
unreachable and a Google Form link is set there, the Apply buttons open that form; otherwise
they dial the organisers. The Apply buttons hide themselves after the deadline.
