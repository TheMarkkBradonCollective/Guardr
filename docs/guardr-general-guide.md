# Guardr — Guide

**Last updated:** Friday, September 26, 2026

Guardr connects **clients** who need security coverage with **licensed guards** through an independent-contractor technology marketplace. Guardr staff **verify guard credentials** for marketplace eligibility — that is the platform's core compliance role. Guardr is not the employer, PPO, or staffing agency.

This guide explains how Guardr works: which page to open, where actions appear, what button or slider to use, and what status changes after each step.

Use it as the operating manual for the whole app:

- **Clients** hire as **Personal** (individual pays) or **Business** (company pays), post or request coverage, choose guards, pay, confirm coverage, and contact support. Both types are repeat clients.
- **Guards** upload required credentials on the **activation screen** while their application is under review, become **active** after staff approve and verify credentials, then apply for work, head to jobs, complete self-audits, submit reports, and collect pay.
- **Staff** (Moderator, Administrator, Director, Founder) each have defined responsibilities — see the role-specific guides below. Staff are **employees** of the platform operator (not independent contractors like guards).

### Signup paths (important)

Signup is three screens: **I need security** vs **I want to work**, then Personal vs Business (if hiring), then licensed guard vs **Apply to work at Guardr** (if working).

| Path | Who it's for | How to start |
|------|--------------|--------------|
| **Marketplace — Personal client** | You hire and pay as yourself. The job can still be at a venue. Request, rebook, and schedule recurring coverage. | Homepage → **I need security** → **Personal** |
| **Marketplace — Business client** | A company, venue, or organization is the contracting party. Extra tools for sites, staffing, reporting, and team contacts. | Homepage → **I need security** → **Business** |
| **Marketplace — Guard** | Licensed security professionals seeking field work as independent contractors | Homepage → **I want to work** → **I'm a licensed guard** |
| **Work at Guardr — Staff** | Platform operations jobs (Support through Founder) | Homepage → **I want to work** → **Apply to work at Guardr** |

Do **not** use guard or client signup if you are applying for a staff job — use **Apply to work at Guardr** instead. Personal vs Business is **who pays**, not the type of location.

### Website vs role apps (September 2026)

Guardr is **app-first** for marketplace field work:

| Who | guardr.co in a **browser tab** | **One Guardr PWA** (Add to Home Screen / Install) | **Android role APK** |
|-----|--------------------------------|-----------------------------------------------------|----------------------|
| **Customer (active)** | Account shell only | Full **Customer** ops (same as APK) — one app, sign in as Customer | **Customer APK** — recommended on Android for FCM/GPS |
| **Guard (active)** | Account shell only | Full **Guard** ops when installed | **Guard APK** — recommended in the field |
| **Guard / Customer (pending / activating)** | Activation + credentials | Same activation flow when installed | Install from **Downloads** when ready |
| **Staff (active)** | Full **operations** in browser | Full **Staff** ops when installed | Optional **Staff APK** |

There is **one** installable PWA (`/manifest.json`, scope `/`) — not separate home-screen apps per role. Pick your role at sign-in.

**Messenger** is a separate companion app (messages and support for whichever role you sign into). It does **not** replace the Customer or Guard app.

**Downloads:** [guardr.co/download](https://www.guardr.co/download) lists **Guard**, **Customer**, **Staff**, and **Messenger** APKs. The account **Downloads** page shows only APKs allowed on **this device** (other role APKs are blocked; Messenger is always allowed).

**Device policy:** one Guardr **role app** per phone and one **account** per device for those apps. Signing out does **not** clear the device binding.

**Release:** **v1.0.134-beta** (Android build **234**).

### User-facing labels (August 2026)

Guardr uses different words depending on who is looking at the screen. Internal code and database tables still use `client` — only the **display text** changed.

| Audience | What you see | Notes |
|----------|--------------|-------|
| **Guards** | **Customer** on shifts, messages, and job details | The person or business hiring coverage for that job |
| **Staff ops** | **Customers** in the sidebar and roster panels | Formerly labeled "Clients" in staff UI |
| **Sign-in** | **Log in as customer** | Marketplace hiring party (personal or business account) |
| **Sign-up** | **I need security** → Personal or Business account | Unchanged marketing path on the homepage |
| **Auth chrome** | **Customer sign in** / **Customer workspace** | Login and session headers for hiring accounts |

Staff **create** actions (add customer, guard, staff, credential, job) appear **on the page** — not as buttons in the left sidebar. **Management** and **Credentials** always show their add controls when your role allows them.

### Where to open this guide

| Audience | How to open it | Page title |
|----------|----------------|------------|
| **Public** | **guardr.co/guide** or **Guide** on the homepage · **Download** / **Manuals** in nav and footer | **Guide** (in-app) · PDF manuals at **/manuals** · install at **/download** |
| **Client** | Website account → **Guide** or **Settings → User manuals**; Customer app account menu → **Guide** | **Guide** + PDF downloads |
| **Guard** | Website activation / account → **Guide**; Guard app account menu → **Guide** | **Guide** + PDF downloads |
| **Staff** | Left sidebar → **Guide** — filter by role · **Settings → User manuals** | **Guide** + PDF downloads |

### Main navigation by role

| Role | Main pages |
|------|------------|
| **Client (website browser, active)** | Account shell — **Home**, **Profile**, **Billing** / **Payments**, **Downloads**, **Settings**, **Support**, **Documents**, **Guide**. Use **Open app** or **Downloads** for the Customer APK. |
| **Client (Customer app)** | **Map**, **Home**, **Messages**, **Guards**, **Jobs**, plus **More** → **Payments** (personal) or **Billing** (business), **Locations** / **Sites**, **Notifications**, **Settings**, **Profile**, **Guide**. **Reports** is business-only. |
| **Guard (website — pending / approved)** | **Activation screen** — upload credentials; **Support** / **Contact support**; **Guide** / PDF manuals; **Settings** (sign out). |
| **Guard (Guard app — active)** | **Map**, **Jobs**, **Payments**, **Messages**, plus account menu → **Profile**, **Notifications**, **Performance**, **Vehicle** (if driving jobs), **Preferences**, **Availability**, **Settings**, **Guide** |
| **Moderator** | **Overview**, **Map**, **Jobs**, **Applications**, **Credentials**, **Customers**, **Guards**, **Messages**, **Incidents**, **Stats** (desktop), **Guide** |
| **Staff (pending / approved ops)** | **Staff activation** — upload government ID (front, back, selfie) and connect Stripe; ops panels blocked until **active** |
| **Staff (management, Manager+)** | Ops dashboard available while **approved** (inactive on roster); upload government ID from **Profile** until verified and auto-activated — not the activation screen |
| **Staff (active)** | Role-based sidebar — see **Staff role permissions**; **Profile** for government ID updates and **Timesheets**; Directors/Founders also use **Payments** for staff compensation |
| **Administrator** | Moderator pages plus credential verification queues, **Disputes**, **Analytics**, partial **Settings** |
| **Director** | Administrator pages plus **Payments**, **Staff** team management, full financial controls, **Dev notes** |
| **Founder** | Everything Directors can do plus platform governance settings (payment modes, homepage messages, top-tier staff management) |

---

## IC marketplace model

Guardr is a **California-aligned independent contractor technology marketplace**. The platform verifies that guards meet credential requirements; it does not dispatch, supervise, or employ guards on site.

## California BSIS training — what guards need

Official reference: [BSIS guard training regulation](https://www.bsis.ca.gov/industries/g_train.shtml)

### Terminology (read this first)

Training schools and BSIS use overlapping words. On the **official BSIS site**:

- **Power to Arrest** (3 hours) and **Appropriate Use of Force** (5 hours) — initial 8-hour course; upload as **two separate certificates**.
- **Mandatory Courses** — four 4-hour skill courses (Public Relations, Observation & Documentation, Communication, Liability/Legal).
- **Elective Courses** — additional skills modules schools package with the mandatory block into a **32-hour first-year course**.
- **Continuing Education** on BSIS — the **annual 8-hour refresher** (with at least 2 hours of use-of-force review).

**On Guardr**, **Continuing Education** means the **full 32-hour first-year package** (all 9 course certificates below). The annual 8-hour BSIS refresher is separate — staff may request it later; it is **not** required to activate.

Course completion certificates are **kept by your employer on file** — BSIS does not collect them. Upload each certificate to Guardr so staff can verify marketplace eligibility.

### Four credentials Guardr verifies before activation

| # | Credential | What to upload |
|---|------------|----------------|
| 1 | **Government ID** | Front, back, selfie, state, number, expiration |
| 2 | **BSIS Guard Card** | Guard registration card document photo |
| 3 | **Mandatory training (PTA / UOF)** | Power to Arrest + Appropriate Use of Force as **separate** certificates (combined 8-hour certs are not accepted) |
| 4 | **Continuing Education** | All **9** certificates in the 32-hour BSIS CE package (after PTA/UOF) |

**Optional — Additional documents:** Certificate of Insurance (COI), additional insurance (vehicle / professional E&O), and extra licenses or certifications. Guards add these from **Credentials → Additional documents** at any time. They are stored, reviewed, and shown to clients, but a missing or expired COI never blocks signup, profile approval, activation, or jobs.

**32-hour CE package courses (9 certificates, 32 hours total):**

| Course | Hours |
|--------|-------|
| Communication and Its Significance | 4 |
| Public Relations | 4 |
| Observation and Documentation | 4 |
| Liability / Legal Aspects | 4 |
| Officer Safety | 4 |
| Trespass | 4 |
| Evacuation Procedures | 2 |
| Monitoring Crowd Control | 2 |
| Arrests, Search and Seizure | 4 |

**Not required to activate:** annual 8-hour BSIS refresher, supplemental BSIS courses (Access Control, Driver Safety, Workplace Violence, etc.), weapons permits, medical certs, FEMA.

### What Guardr staff do (by role)

| Staff role | Primary responsibilities |
|------------|-------------------------|
| **Moderator** | Approve guard and client **applications**, monitor activity, review reports |
| **Administrator** | Everything Moderators do, plus **verify credentials** (government ID, guard card, COI, training certs), review job requests, handle disputes, suspend users |
| **Director** | Full platform operations — financial controls, cash handling, job creation, guard assignment (dispute/safety only), manage Administrators and Moderators |
| **Founder** | Platform governance overseer — everything Directors do, plus manage Directors and all staff tiers, platform settings, homepage messages |

**Credential verification and account activation are Administrator and above only.** Moderators approve applications but do not verify documents or activate accounts.

### How jobs and coverage work

- Guards **self-select** — they apply directly; clients approve or decline.
- Staff placement is for **dispute or safety situations only**.
- **Self-audit photos** at shift start are **guard-submitted** (selfie, uniform, shoes) — clients review and confirm.
- Guards can upload credentials while **pending**; staff verify after application approval; guards browse the app only after staff **activate** the account.
- Clients **approve guards** before a job becomes **Accepted**.
- Card/Stripe is the primary payment path; payouts auto-release to Stripe Connect after completion unless a dispute holds them.

---

## Whole app — start to finish (your perspective)

This section walks through Guardr from first sign-up to final payout — the same journey every user type follows, in order.

### Phase 1 — Accounts exist

| Who | What you do | What happens next |
|-----|-------------|-------------------|
| **Client** | Sign up as **Personal** or **Business** → complete **Profile** (and required credentials) → wait on **Home** ("Account pending approval") | Moderator+ approves from **Applications** |
| **Guard** | Sign up → land on **activation screen** ("Application under review") — upload four required credentials (COI optional, add later) | Moderator+ **approves application** (`pending` → `approved`) |
| **Staff** | Sign in with credentials provided by a Director or Founder | Full staff console opens per your role |

### Phase 2 — Guard becomes marketplace-eligible (manual, three steps)

```
1. Guard uploads credentials while pending →  credentials attached to application
2. Moderator+ approves application     →  `pending` → `approved`
3. Administrator+ verifies each cred   →  ID, guard card, mandatory training, CE
4. Account activates automatically     →  guard gets Map / Jobs / Payments
```

Guards stay on the **activation screen** until activation. The progress bar tracks all four required credentials from sign-up. A COI is never part of that gate.

### Phase 3 — A job gets posted and paid

| Step | Actor | Action | Page |
|------|-------|--------|------|
| 1 | Client | Post job offer | **Home** or **Jobs** → slide to post |
| 2 | Administrator+ | Approve listing (unless client is trusted) | **Applications** (job offers queue) |
| 3 | Client | Pay by card (Stripe) | **Jobs** → Pay Now |
| 4 | Job status | **Open** — visible on guard **Map** | — |

### Phase 4 — Guard gets the job

**Marketplace path:**

1. Guard opens **Map** → slides **Apply for job**.
2. Application goes **directly to the client** (staff do not pick guards).
3. Client opens **Jobs** → **Approve guard** or **Decline guard**.
4. Job becomes **Accepted**.

**Direct request path:**

1. Client opens **Guards** → selects a guard → **Send assignment request**.
2. Guard opens **Map** → slides **Claim job**.
3. Job becomes **Accepted** (no client application step).

### Phase 5 — Shift runs

| Step | Actor | Action | Page |
|------|-------|--------|------|
| 1 | Guard | Arrive on site | **Map** → slide to arrive |
| 2 | Guard | Start shift + self-audit photos | **Map** → slide to start shift |
| 3 | Client | Confirm self-audit photos | **Jobs** or **Live coverage** |
| 4 | Guard | Work shift — message client, file reports as needed | Active shift controls |
| 5 | Guard | End shift | **Map** → slide to end shift |
| 6 | Job status | **Completed** | — |

Staff monitor from **Map** and **Jobs**. Incidents appear in **Incidents**.

### Phase 6 — Money moves

1. Client paid at checkout (Stripe) before or when the job ran.
2. Platform auto-releases guard payout to Stripe Connect ~48 hours after completion.
3. Guard opens **Payments** → **Send to my bank** when available.
4. If overtime is disputed, payout may be held — Director/Founder resolve in **Payments** / **Disputes**.

### Phase 7 — Close the loop

- Client rates the guard from **Jobs**.
- Client reviews reports from **Home → Reports**.
- Guard reviews earnings in **Payments**.
- Anyone can open **Messages → Support** for help tickets and reports.

### Your cheat sheet — "who acts next?"

| Situation | Who has the ball |
|-----------|------------------|
| New client waiting | **Moderator+** — approve client account |
| New guard waiting (no creds yet) | **Moderator+** — approve guard application |
| Guard approved, creds uploading | **Guard** — upload on activation screen |
| Creds uploaded, pending review | **Administrator+** — verify in **Credentials** |
| All four required creds verified | **Administrator+** — activate account |
| Job posted, not live | **Administrator+** — approve job offer |
| Job open, not paid | **Client** — Pay Now |
| Guard applied | **Client** — approve or decline guard |
| Shift not started | **Guard** — arrive and start shift |
| Self-audit pending | **Client** — confirm photos |
| Shift done, payout pending | **Platform** — auto-release (~48h) unless dispute hold |
| Overtime disputed | **Director/Founder** — **Disputes** / **Payments** |

---

## Job status lifecycle

Every job offer moves through these statuses:

| Status | Meaning | Where people usually see it |
|--------|---------|-----------------------------|
| **Draft** | Client started a job but has not submitted it yet | Client job-posting flow |
| **Pending review** | Client submitted the job and staff must approve it | Client **Jobs** page; staff **Applications** (job offers) and **Jobs** |
| **Open** | Staff approved the listing; guards can apply, or payment/assignment can continue | Client **Jobs** page; guard **Map**; staff **Jobs** |
| **Accepted** | A guard is assigned and confirmed | Client **Jobs** / live job; guard **Map** / **Jobs**; staff **Jobs** / **Map** |
| **In progress** | Guard arrived, started the job, and completed or skipped self-audit | Client live job / **Jobs**; guard **Map** (full-screen active job); staff **Map** / **Jobs** |
| **Completed** | Guard ended the shift | Client **Jobs**; guard **Jobs** / **Payments**; staff **Payments** |
| **Closed** | Job is archived, cancelled, or no longer active | Staff **Jobs** and historical views |

### Standard marketplace sequence

1. Client posts job.
2. Staff approves listing (unless client is trusted).
3. Client pays by card (Stripe).
4. Guard applies — application goes **directly to the client**.
5. Client approves or declines the guard.
6. Guard arrives, starts the shift, and submits self-audit.
7. Client confirms self-audit photos and watches live coverage.
8. Guard ends the shift.
9. Platform auto-releases Stripe payout after the completion delay (staff override only on dispute hold).
10. Client rates the guard and reviews any reports.

### Direct request sequence

1. Client opens **Guards**, selects a guard, and sends a direct assignment request from the guard profile.
2. Guard claims the direct request.
3. Staff and payment controls still apply as configured.
4. The job moves to **Accepted** once the direct assignment is confirmed.

### Process charts

These charts show the same process visually. Use them when you need to know "who has the next action?" quickly.

#### Marketplace job chart

```
CLIENT                         STAFF                         GUARD
  |                              |                             |
  | Post job offer               |                             |
  |----------------------------->|                             |
  | Status: Pending review       |                             |
  |                              | Review job offer            |
  |                              | Approve listing             |
  |<-----------------------------|                             |
  | Status: Open                 |                             |
  | Pay Now (Stripe)             |                             |
  |----------------------------->|                             |
  |                              |                             | Map: apply for job
  |                              |                             |---------------------------->|
  |<-----------------------------------------------------------| Application to client
  | Approve guard / Decline      |                             |
  |----------------------------->|                             |
  | Status: Accepted             |---------------------------->|
  |                              |                             | Arrive on site
  |                              |                             | Start shift + self-audit
  |<-----------------------------------------------------------|
  | Confirm self-audit photos    |                             |
  |                              | Monitor live job             |
  |                              |                             | End shift
  |<-----------------------------------------------------------|
  | Status: Completed            |                             |
  | Review/rate/report           |                             |
  |                              | Auto Stripe payout (~48h)    |
```

#### Direct request chart

```
CLIENT                         GUARD                         STAFF
  |                              |                             |
  | Guards page                  |                             |
  | Select guard profile         |                             |
  | Send assignment request      |                             |
  |----------------------------->|                             |
  |                              | Map: direct request appears  |
  |                              | Slide to claim job           |
  |<-----------------------------|---------------------------->|
  | Status: Accepted             |                             | Monitor job/payment
  |                              | Arrive -> Start -> Audit     |
  |<-----------------------------|                             |
  | Confirm audit / message      |                             |
  |                              | End shift                    |
  |<-----------------------------|---------------------------->|
  | Review completed job         | Payments tab                 | Payments closeout
```

#### Payment and payout chart

```
CLIENT PAYMENT
  |
  |-- Card (Stripe) — platform default
        -> Client Jobs page: Pay Now
        -> Stripe checkout
        -> Job runs after payment clears

GUARD PAYOUT
  |
  |-- Stripe Connect (automatic)
        -> Guard Payments page: Connect bank account
        -> Platform auto-releases payout ~48h after shift completion
        -> Guard Payments page: Send to my bank when available
        -> Staff Payments: manual release ONLY when payout is on dispute hold
```

#### Guard activation chart

```
GUARD (pending)                       MODERATOR+
  |                                     |
  | Sign up                             |
  | "Application under review"          |
  | Upload ID, COI, guard card, certs   |
  |------------------------------------>|
  |                                     | Approve application (pending → approved)
  |                                     |
GUARD (approved)                      ADMINISTRATOR+
  |                                     |
  | Finish any missing credentials      |
  | Progress bar updates                |
  |------------------------------------>|
  |                                     | Verify each credential (no auto-activate)
  |                                     |
GUARD (approved, all verified)        PLATFORM
  |                                     |
  | Account activates automatically     |
  |------------------------------------>|
  |                                     | Manually activate account
  | Full app unlocks (active)           |
  | Map / Jobs / Payments / Messages  |
```

#### Exception and escalation chart

```
Issue or exception
  |
  |-- Missing location coordinates
  |     -> Staff Jobs: add/verify location or use current location
  |
  |-- Guard skips self-audit
  |     -> Job flagged No Self Audit
  |     -> Guard should upload photos when able
  |     -> Client Jobs/Live coverage: confirm photos when available
  |
  |-- Incident or activity report
  |     -> Guard active shift: Report incident / Activity report
  |     -> Staff Incidents: review full report
  |     -> Client Home: Reports
  |
  |-- Late clock-out overtime
  |     -> Guard Jobs: Approve overtime
  |     -> Client Jobs: Approve overtime or Dispute charge
  |     -> Staff Payments or Disputes: settle and close
  |
  |-- Support question
        -> Client/Guard sidebar **Messages** group: **Messages** (job chats) or **Support** (tickets/reports)
        -> Staff sidebar **Messages** group: **Messages** (job/staff chat) or **Support** (ticket inbox)
```

---

## Client guide

### Personal vs Business (one client system)

`client_type` is **who is hiring and paying**, not the site type and not how often you book.

| | **Personal** | **Business** |
|--|--------------|--------------|
| Who pays | You, as an individual | A company, venue, or organization |
| Repeat use | Request, rebook, and schedule recurring coverage | Same, plus management tools |
| Home shortcuts | Request security, rebook a guard, preferred locations, schedule, recurring security | Post job, browse guards, sites, schedule, multi-guard site, reports |
| Guard count per request | Up to **4** | Up to **50** |
| Extra tools | — | Multiple sites, staffing/rosters, reporting, team contacts, company documents, business billing |

A personal client can still hire for a venue. A business can still post a private event. Contacts on the profile are the first team-access slice — Guardr does not invent a second login system for extra users.

### Client page map

| Page | Where it is | What it is for |
|------|-------------|----------------|
| **Map** | Bottom navigation | Full-screen job geography — tap pins for details; active shift tracking |
| **Home** | Bottom navigation | Quick actions, account status, live coverage shortcuts; **Reports** shortcut is business-only |
| **Messages** | Sidebar **Messages** group | Job chats and team threads |
| **Support** | Sidebar **Messages** group | Contact support, file a report, view ticket threads |
| **Guards** | Bottom navigation | Browse guard profiles and send direct requests (personal: rebook) |
| **Jobs** | Bottom navigation | View posted jobs / requests, pay, approve guards, confirm audits, approve overtime, rate guards |
| **Payments** / **Billing** | Sidebar → **Payments** (Account group on phone) | Invoices and payment history. Personal labels this **Payments**; business labels it **Billing** |
| **Locations** / **Sites** | Account menu / More | Saved places. Personal: **Locations**; business: **Sites** |
| **Reports** | Account menu / More | Activity and incident reporting — **business accounts only** |
| **Profile** | Account menu | Personal or company/contact details plus the **Credentials** library |
| **Guide** | Account menu | This guide |

### 1. Sign up, finish the profile, and wait for approval

1. Choose **I need security**, then **Personal** or **Business** (who hires and pays).
2. Complete profile details from **Profile** in the account menu.
3. Upload required credentials on **Profile** (see **Client credentials** below). Government-issued ID is always required.
4. Watch **Home** for the pending approval state:
   - A pending client sees **Account pending approval** on **Home**.
   - Most operational pages are blocked until staff approves the account.
   - While pending, clients can still use **Home**, **Profile**, **Messages**, and **Guide**.
5. Staff approve the account from **Applications** or the **Clients** roster.
6. After approval, the full client dashboard opens. Personal and business share the same client workspace — business unlocks extra management tools.

### Client credentials

**Where:** Client **Profile → Credentials**. Staff review from **Credentials → Clients**.

| Column | Meaning |
|--------|---------|
| **Credential Name** | Catalog item (government ID, alcohol license, event permit, and so on) |
| **Applicable To** | Personal clients, business clients, or both |
| **Required For** | Always required for that account type, required for specific job types, or library-only until staff sets Required For |
| **Upload** | Photo/document of the credential |
| **Expiration Date** | Optional expiry |
| **Verification Status** | Pending upload, pending review, verified, rejected, expired |

Always required:

- **Personal** — Government-issued ID for the individual hiring Guardr
- **Business** — Government-issued ID for the authorized representative

Everything else stays in the library until an administrator sets **Required For** (defaults: alcohol licenses for nightclub/bar jobs; event / special-event permits for event job types). Posting or requesting coverage is blocked until required credentials for that **client type + job type** are verified.

Staff (Manager+) edit the library from **Credentials → Clients**.

### 2. Post a marketplace job

A marketplace job is open to qualified guards. Personal accounts label this **Request security**; business accounts label it **Post job**.

1. Open **Home**.
2. Under quick actions, select **Post job offer** / **Request security**.
   - You can also open **Jobs** and select **+ Request security** (personal) or **+ Post a job** (business).
   - Home shortcuts like **Schedule**, **Recurring security** (personal), or **Multi-guard site** (business) open the same posting flow with a preset.
   - If required client credentials for that job type are not verified, posting is blocked until staff approve the uploads.
3. On the **Post job offer** page, enter the job basics:
   - Site name or job title.
   - Address and state.
   - Schedule, start/end time, and coverage needs.
   - Guard requirements and operational instructions.
   - Pay and billing details.
4. On the address/location step:
   - Select **Use current location** if you are at the site and want the app to fill GPS coordinates.
   - If you are not at the site, manually enter the address and coordinates when available.
   - If coordinates are missing, staff may need to add or verify them before the job is cleanly visible on maps.
5. Review the summary.
6. Slide **Slide to post job offer**.
7. The job appears in **Jobs** with status **Pending review**.

What happens next:

- Staff see the submitted job in **Applications** (job offers) and **Jobs**.
- Staff approve or decline the listing.
- Once approved, the job becomes **Open**.

### 3. Request a specific guard directly

Use this when you already know which guard you want.

1. Open **Guards** from the sidebar (menu button on phone).
2. Select a guard profile.
3. Review the guard's resume, licenses, experience, and availability details.
4. Select **Send assignment request to [guard name]** from the guard profile.
5. The app opens **Request guard**.
6. Enter the same assignment details you would enter for a marketplace job:
   - Site/location.
   - Schedule.
   - Instructions.
   - Pay and billing details.
7. Use **Use current location** if you are posting from the job site.
8. Slide **Slide to send request to [guard name]**.
9. After submission, return to **Jobs** to track the request.

Important difference from marketplace jobs:

- The client already selected the guard.
- The client does not need a later **Approve guard** step for that same guard.
- The guard still needs to claim/accept the direct request, and payment or staff controls still apply.

### 4. Track staff review

1. Open **Jobs**.
2. Find the job card.
3. Check the status:
   - **Pending review** means staff still need to approve the listing.
   - **Open** means the listing is approved.
   - **Accepted** means a guard is assigned.
4. If staff decline or request corrections, update the job details as instructed.

Staff review usually happens from:

- **Applications** (job offers queue).
- **Jobs**.

### 5. Pay for the job

Payment appears on the job card in **Jobs** after the listing is ready for payment.

1. Open **Jobs**.
2. Expand or open the job card.
3. Select **Pay Now** / **Pay for this job** to complete Stripe checkout.
4. Return to **Jobs** to confirm the payment state.

Payment unlocks guard assignment for marketplace jobs when platform settings require payment before hiring.

### 6. Approve or decline guard applications

This step applies to marketplace jobs after guards apply.

1. Open **Jobs**.
2. Open the **Open** job card.
3. Look for the guard application area — e.g. **Guard application** or a message that a guard applied for your job.
4. Review the applying guard.
5. Choose one:
   - **Approve guard** assigns that guard and moves the job to **Accepted**.
   - **Decline guard** removes that application and keeps the job open for other applicants.

What happened before you see this:

- A qualified guard applied from their **Map**.
- The application was sent **directly to you** for approval (no staff picks the guard).

### 7. Watch accepted jobs and live coverage

After a job is **Accepted**:

1. Open **Jobs** to see assignment details.
2. Open **Home → Live coverage** or the **Map** to watch active coverage.
3. Use **Messages** or job chat to coordinate with the assigned guard.
4. Remember: the client does not start the shift. The guard starts the shift from the guard app.

The guard will:

1. Open **Map**.
2. Slide **Slide to arrive on site**.
3. Slide **Slide to start shift**.
4. Complete self-audit photos at clock-in, or skip with a **No Self Audit** flag until photos are added.

### 8. Confirm self-audit photos

Self-audit photos document that the guard arrived prepared. Guards take these photos themselves at shift start.

1. Open **Jobs** or **Live coverage**.
2. Open the active job.
3. Find the **Guard self-audit** / **Guard self-audit photos** section.
4. Review the selfie, uniform, and shoes photos.
5. Select **Confirm self-audit photos** when the photos are acceptable.

If the guard skipped the audit:

- The job may show **No Self Audit** until the guard uploads the required photos.

### 9. Use messages, job chat, support, and reports

Use the **Messages** sidebar group for communication:

1. Open **Messages** for job chats and team threads.
2. Open **Support** for help tickets and formal reports.
3. Select **Contact support** to open a new support ticket.
4. Select **File a report** when you need to send a structured report to staff.

Use reports from **Home**:

1. Open **Home**.
2. Select **Reports**.
3. Review **Incident Report**, **Activity Report**, or **Property Report** items.
4. Open a report to see full details.

### 10. Handle overtime

Overtime can appear when a guard clocks out late and the app calculates an extra amount.

1. Open **Jobs**.
2. Open the completed or overtime-flagged job.
3. Find **Late clock-out overtime**.
4. Choose one:
   - **Approve overtime $X** if the charge is valid.
   - **Dispute charge** if the overtime is incorrect.
5. If approved, pay the overtime with **Pay $X by card** (Stripe).

### 11. Job completion, rating, and review

1. The guard ends the shift from the guard app with **Slide to end shift**.
2. The job becomes **Completed**.
3. Open **Jobs**.
4. Review any reports, photos, overtime, and payment notices.
5. Use the job detail rating action to rate the guard when available.
6. Guard payout auto-releases to Stripe Connect after the platform delay unless a dispute holds it.

### 12. Payments

After staff approve a completed job for billing, clients can view and pay formal invoices.

1. Open **Payments** from the sidebar (under Account on phone).
2. Each row shows the job, invoice number, amount, and status (**Draft**, **Payment due**, **Paid**).
3. Tap an invoice to open details — review line items, dates, and totals.
4. Use **Download PDF** to save or share the invoice.
5. When status is **Payment due**, pay with **Pay by card** (Stripe) or Square if enabled.
6. You receive a push notification when an invoice is ready (if push is enabled in **Settings**).

Payments complements the in-app **Jobs → Pay Now** flow — some jobs may show payment on the job card first; the Payments page is the record for approved billing.

---

## Guard guide

### Guard page map

| Page | Where it is | What it is for |
|------|-------------|----------------|
| **Activation screen** | Shown automatically after sign-in until account is **active** | Upload credentials, track application progress, wait for staff activation |
| **Map** | Bottom navigation (active guards only) | Full-screen map — tap pins for open jobs, direct requests, and active shifts |
| **Jobs** | Bottom navigation (active guards only) | Upcoming assignments, past work, overtime review |
| **Payments** | Bottom navigation (active guards only) | Stripe setup, earnings, and bank payouts |
| **Messages** | Sidebar **Messages** group (active guards only) | Job chats and team threads |
| **Support** | Sidebar **Messages** group (active guards only) | Contact support, file a report, view ticket threads |
| **Profile** | Account menu (active guards only) | Personal profile, resume, experience; **Credentials** tab for uploads; **Inventory** tab for equipment and uniforms; **Timesheet** tab for read-only shift clock history from job audit |
| **Notifications** | Account menu | Inbox — tap to open list; unread badge on avatar; mark all read |
| **Settings** | Account menu | Appearance, push notifications, app update / install options, notification sound (APK), legal pages, sign out — available on activation screen too |
| **Performance** | Account menu (active guards) | Overall, Standing, and Driving priority tabs; tier breakdown and rewards |
| **Vehicle** | Account menu (active guards, when driving jobs apply) | Vehicle profile, insurance link, staff approval for driving priority |
| **Preferences** | Account menu (active guards) | Job type and work-style preferences |
| **Availability** | Account menu (active guards) | Schedule and availability windows |
| **Guide** | Account menu (including while pending) | This guide + **Download PDF manuals** |

### 1. Sign up, get approved, upload credentials, and become active

1. Create a **Guard** account during sign-up.
2. After sign-in you land on the **activation screen** with **Application under review**:
   - Upload government ID, guard card, mandatory training, and Continuing Education while staff reviews your application. A COI is optional — add it later from **Additional documents**.
   - **Map**, **Jobs**, **Pay**, **Messages**, **Profile**, and **Guide** are blocked.
3. When a **Moderator+ approves your application** (`pending` → `approved`):
   - Staff can verify the credentials you already uploaded.
   - Continue completing any missing items on the activation screen:
     - Government ID (front, back, selfie, state, number, expiration).
     - (Optional) Certificate of Insurance (COI) under Additional documents.
     - BSIS guard card.
     - Mandatory training (PTA/UOF).
     - Continuing Education — full **32-hour BSIS CE package** (all 9 course certificates).
     - Optional extra credentials (annual 8-hour refresher, supplemental BSIS, firearms, medical, FEMA).
4. **Administrators verify each credential** — nothing auto-verifies on upload.
5. When all four required credentials are verified, your account **activates automatically** (`approved` → `active`). A missing COI does not hold activation.
6. After activation, the full guard app opens — **Map**, **Jobs**, **Pay**, **Messages**, and **Profile**.

Grace period (optional training):

- If mandatory training or Continuing Education is not on file when staff activate your account, a **48-hour grace window** applies automatically.
- Upload missing credentials before the grace expires, or marketplace access may be restricted until they are on file.

### 2. Set up pay

1. Open **Pay**.
2. Select **Connect bank account** and complete Stripe Connect setup.
3. After completed jobs, payouts auto-release to Stripe Connect after the platform delay (~48 hours).
4. Use **Send to my bank** when earnings are available.

### 3. Find marketplace jobs

1. Open **Map**.
2. Browse open jobs near you.
3. Open a job sheet to review:
   - Location and site details.
   - Shift schedule.
   - Pay.
   - Requirements.
   - Instructions or operational briefing when available.
4. If you qualify and want the job, use **Slide to apply for job**.
5. Wait for the **client** to approve or decline your application.

What happens after applying:

- Your application goes **directly to the client**.
- The client sees **Approve guard** or **Decline guard** on **Jobs**.
- If the client approves, the job becomes **Accepted**.

### 4. Claim direct requests

Direct requests are assignments a client sent to you specifically.

1. Open **Map**.
2. Open the direct request job sheet.
3. Review all details.
4. Use **Slide to claim job**.
5. Once confirmed, the assignment appears in **Jobs** and active shift controls appear when the shift window opens.

### 5. Review upcoming and past jobs

1. Open **Jobs**.
2. The tier hero shows a breakdown of open, scheduled, completed, and missed work — tap a legend item or tab to filter.
3. Use upcoming jobs to confirm schedule and site details.
4. Use past jobs to review completed work, overtime prompts, ratings, and history.
5. Open job chat from the job when you need assignment-specific communication.

### 6. Multi-guard jobs

Some jobs need more than one guard. Each guard applies independently — there is no crew coordinator or standing team on Guardr.

1. Open a multi-guard job from the map or **Jobs**.
2. Tap **Apply** to request one roster slot.
3. After Guardr staff review (when required), the client approves each guard individually.
4. Once every slot is approved, the job can move forward as a coordinated shift.

**If trusted status is removed:**

- You can still work as a regular guard but future applications may require Guardr staff review again.

### 7. Performance, vehicle, and driving priority

**Performance** (account menu → **Performance**):

- **Overall** — composite tier and rating across all job types.
- **Standing** — foot-patrol / static-post priority progress.
- **Driving** — vehicle-patrol priority progress (requires approved vehicle + valid insurance).

**Vehicle** (account menu → **Vehicle**, when driving jobs apply):

1. Upload **vehicle insurance** in **Profile → Credentials** first.
2. Save vehicle details (make, model, plate, etc.) on the **Vehicle** page.
3. Submit for staff approval — driving priority stays locked until approved.
4. Renew insurance before expiry — expired insurance blocks vehicle/driving access.

### 8. Start a job

Within about 24 hours of start, **Map** can show a **Next Job** card with a live countdown. Tap it for full briefing details and **Slide to start heading**.

Once you start heading, the app opens a full-screen active job until the job is complete. Clients see your live location from en route onward.

1. Open **Map** (or the **Next Job** card).
2. Review the job briefing and acknowledge when prompted.
3. Use **Slide to start heading** to go en route.
4. Use **Slide to arrive on site** when you are physically at the location (GPS required; not limited to the old 15-minute start window).
5. Use **Slide to start job**.
6. Complete the self-audit modal:
   - Selfie.
   - Uniform photo.
   - Shoes photo.
7. Submit the self-audit to start the job.
8. The job becomes **In progress**.

If you cannot complete the self-audit:

- Use **Skip self audit** only when necessary (still requires on-site GPS).
- The job is flagged **No Self Audit** until you upload the three required photos yourself.

### 9. Work the job

During an active job, use the full-screen job controls:

- **Message client** for job chat.
- **Report incident** for safety or security incidents.
- **Activity report** for routine activity notes.
- Review site instructions and operational briefing when available.

Incident reporting:

1. Select **Report incident**.
2. Complete the incident form.
3. Submit it.
4. The app confirms **Incident report filed**.
5. Staff see the report in **Incidents**, and clients can review report details.

Activity reporting:

1. Select **Activity report**.
2. Enter the activity note.
3. Submit it.
4. The app confirms **Activity logged**.

### 10. Complete a job

1. At the end of the job, use the full-screen active job controls (or open **Map** if needed).
2. Use **Slide to complete job** during the allowed end window.
3. Confirm checkout details.
4. Complete any optional client rating prompt.
5. The job becomes **Completed**.
6. Earnings appear under **Pay** after the payment/payout rules are satisfied.

Late completion:

- If you complete late, the app may ask for a time confirmation.
- Late completion can create overtime that both guard and client must approve.

### 11. Review overtime

1. Open **Jobs**.
2. Open the job with **Late clock-out overtime**.
3. Review the overtime amount and details.
4. Select **Approve overtime** if the overtime is correct.
5. If client approval/payment is also required, wait for the client and staff payment process.

### 12. Collect payouts

1. Open **Pay**.
2. Review earnings by job.
3. For Stripe payouts:
   - Make sure your bank account is connected.
   - Use **Send to my bank** when payout is available (after auto-release delay).

Payouts depend on:

- Client payment status.
- Auto Stripe payout schedule (~48h after completion).
- Whether overtime or disputes are still open.

### 13. Get help or message people

1. Open **Messages** for job chats.
2. Open **Support** for help tickets and formal reports.
3. During an active job, **Message client** opens the relevant job chat.

---

## Support guide

Support is the help-desk tier under Moderator. You handle **support messages**, review **incident reports**, and monitor activity — you do **not** approve applications or verify credentials.

### What you can do

| Action | Where |
|--------|-------|
| Reply to support tickets and reports | **Messages** / Support inbox |
| Review field reports | **Incidents** |
| Monitor live jobs and map | **Map**, **Overview** |
| Message clients, guards, staff | **Messages** |

### What you cannot do

- Approve guard or client applications (Moderator+)
- Verify credentials, government ID, or insurance (Administrator+)
- Approve job listings, handle disputes, or suspend users
- Access **Payments**, fees, or staff permissions

---

## Moderator guide

Moderators are the front line for account intake and field monitoring. You **approve applications** — you do **not** verify credential documents or activate accounts.

### What you can do

| Action | Where |
|--------|-------|
| Approve client accounts | **Applications** |
| Approve guard applications (`pending` → `approved`) | **Applications** — slide to approve application |
| View guards awaiting credential verification | **Applications** or **Guards** — account auto-activates when Administrator+ verifies all four required creds |
| Monitor live jobs and map | **Map**, **Jobs**, **Overview** |
| Review field reports | **Incidents** (view) |
| Message clients, guards, staff | **Messages** |

### What you cannot do

- Verify credentials, government ID, or insurance (Administrator+ only)
- Approve job listings (Administrator+ only)
- Handle disputes, suspend users, or access **Payments**
- Add staff accounts or change platform fees

### Daily workflow

1. Open **Overview** — check approval queue counts.
2. **Applications** — approve pending clients and guard **applications** (intake only; credentials can be uploaded while pending).
3. **Credentials** — Administrator+ verifies required documents; accounts **auto-activate** when all four required activation credentials are verified. Optional COI and other additional documents can be reviewed from the same panel whenever a guard adds them.
4. **Map** / **Jobs** — monitor active shifts and **No Self Audit** flags on jobs where guards skipped photos.
5. **Messages** — respond to support tickets.

### Guard activation (your role)

| Step | Your action | Guard status |
|------|-------------|--------------|
| 1 | **Slide to approve application** | `pending` → `approved` (guard may already have credentials on file) |
| 2 | Administrator+ verifies all four required credentials in **Credentials** | Account **auto-activates** → `active` when checklist is clear |

Moderators do not verify documents or manually activate accounts.

---

## Administrator guide

Administrators handle credential verification and day-to-day operations. You inherit everything Moderators do **plus** document verification, job reviews, and user management.

### What you can do (in addition to Moderator)

| Action | Where |
|--------|-------|
| Verify government ID | **Credentials** or **Guards** → ID review section |
| Verify credentials (guard card, mandatory training, CE, permits) and optional additional documents (COI, extra insurance, licenses) | **Credentials** or **Guards** |
| Approve or decline job offers | **Applications** (job offers queue) |
| Handle disputes | **Disputes** |
| Suspend or restore users | **Guards** / **Clients** detail panels |
| View analytics | **Analytics** |
| Partial platform settings | **Settings** (integrations — no payment controls); job posting rules under **Clients** |

### Credential verification workflow

1. Open **Credentials** (or **Guards** → guard detail).
2. Review each pending upload — government ID, guard card, training certs, plus any optional COI / additional documents the guard chose to add.
3. **Verify** or **Reject** each document. Nothing auto-verifies.
4. Optional credentials (COI, firearms, medical, FEMA) only appear to clients after you verify them — they never hold the account.
5. When all four required activation credentials are verified, the account **activates automatically** — no separate activate button.

### Job offer review

1. **Applications** (job offers queue).
2. Check location, schedule, pay, requirements, map coordinates.
3. **Slide to approve job** or **Decline** with reason.

---

## Director guide

Directors have unrestricted operational access and financial controls. You manage Administrators and Moderators (not other Directors).

### What you can do (in addition to Administrator)

| Action | Where |
|--------|-------|
| All payment and payout controls | **Payments** |
| Cash handling overrides, refunds, platform fees | **Payments**, **Payment settings** |
| Manage staff team (add Moderators, Administrators) | **Staff** |
| Place guard on job (dispute/safety exception only) | **Jobs** — confirmation required |
| Full analytics with financial data | **Analytics** |
| Dev notes | **Dev notes** (sidebar) |
| Mark guards/customers as **trusted** | **Guards** / **Customers** detail |

### Financial workflow

- Most payouts auto-release ~48h after job completion — **no action needed**.
- **Dispute hold only** — manually release payout when overtime dispute is resolved.
- Monitor **Payments** for overtime awaiting client payment.

### Team management

1. **Staff** panel — view roster.
2. **Add staff** — create Moderator or Administrator accounts.
3. Cannot modify other Directors or Founders.

---

## Founder guide

The Founder is the platform governance overseer. You inherit everything Directors do **plus** top-tier staff and platform configuration.

### What only Founders can do

| Action | Where |
|--------|-------|
| Change payment methods and platform modes | **Payment settings** |
| Edit Founder homepage message | **Settings → Founder message** |
| **Broadcast** (Director+) | **Settings → Broadcast** — send a push and in-app notification to every client, guard, and staff account |
| Manage Director accounts | **Staff** |
| Ultimate platform governance | All panels |

### What you share with Directors

- Financial controls, **Payments**, **Dev notes**
- Trusted status, job exception placement
- **Payment settings** (fees), **Marketplace agreements**, **Audit log**

### Governance principles

- **Support** handles help-desk messages and incident review — they do not approve applications.
- **Moderators** approve applications — they do not verify documents or activate accounts.
- **Administrators** verify credentials and review jobs — they do not manage Directors.
- **Directors** run operations and finances — they do not manage other Directors.
- **Founders** oversee the platform — cannot moderate other Founders.

### Staff page map (all roles)

| Page | Support | Moderator | Administrator | Director | Founder |
|------|---------|-----------|---------------|----------|---------|
| **Overview** | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Map** / **Jobs** | View | ✓ | ✓ | ✓ | ✓ |
| **Applications** / **Credentials** | — | Approve applications | + Verify credentials | ✓ | ✓ |
| **Guards** / **Clients** | View | ✓ | + Suspend | + Trusted | ✓ |
| **Messages** / **Incidents** | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Stats** (desktop) | — | ✓ | ✓ | ✓ | ✓ |
| **Disputes** | — | — | ✓ | ✓ | ✓ |
| **Analytics** | — | — | ✓ | + Financials | ✓ |
| **Payments** | — | — | — | ✓ | ✓ |
| **Staff** | — | — | — | ✓ | + Directors |
| **Management** | — | — | — | ✓ (Manager+) | ✓ |
| **Locations** | — | Review/QC | ✓ | ✓ | ✓ |
| **Service Areas** | — | — | — | ✓ | ✓ |
| **Payment settings** | — | — | — | ✓ | + Payment methods |
| **Marketplace agreements** | — | — | — | ✓ | ✓ |
| **Audit log** | — | — | — | ✓ | ✓ |
| **Permissions** | — | — | — | ✓ | ✓ |
| **Settings** | — | — | ✓ | ✓ | ✓ |
| **Dev notes** | — | — | — | ✓ | ✓ |

---

## Staff role permissions

Guardr staff roles form a hierarchy: **Support → Moderator → Administrator → Manager → Director → Founder**. Each tier inherits the capabilities of the roles below it unless a restriction is noted.

Use this reference when onboarding staff, answering “can I do X?” questions, or routing an escalation to the right tier.

The summary cards below list the key permissions for each role. Expand the topics for sidebar access and common workflows.

### Platform sidebar access

| Page | Moderator | Administrator | Director | Founder |
|------|-----------|---------------|----------|---------|
| **Overview**, **Map**, **Jobs** | ✓ | ✓ | ✓ | ✓ |
| **Applications**, **Credentials**, **Guards**, **Customers** | ✓ | ✓ | ✓ | ✓ |
| **Messages**, **Incidents** | ✓ | ✓ | ✓ | ✓ |
| **Stats** (desktop) | ✓ | ✓ | ✓ | ✓ |
| **Disputes**, **Analytics** | — | ✓ | ✓ | ✓ |
| **Payments** | — | — | ✓ | ✓ |
| **Staff** (operations roster) | — | — | ✓ | + Directors |
| **Management** (Manager+) | — | — | ✓ | ✓ |
| **Locations** (shared job sites) | — | QC / approve | ✓ | ✓ |
| **Service Areas** (city markets) | — | — | ✓ | ✓ |
| **Payment settings** | — | — | ✓ edit platform fees | + payment methods |
| **Marketplace agreements** | — | — | ✓ | ✓ |
| **Audit log** | — | — | ✓ | ✓ |
| **Permissions** | — | — | ✓ role capability toggles | ✓ |
| **Settings** | — | ✓ | ✓ | ✓ |
| **Dev notes** | — | — | ✓ | ✓ |

### Governance principles

- **Moderators** approve applications — they do not verify credential documents or activate accounts.
- **Administrators** verify credentials and review jobs — they do not access payments, audit logs, or executive payment settings.
- **Directors** run operations and finances — they do not manage other Directors.
- **Founders** oversee the platform — cannot moderate other Founders.

### Moderator permissions

- Approve guard and client **applications** (`pending` → `approved`)
- Monitor live jobs, map, and incidents
- Reply to support messages
- **Cannot:** verify credentials, approve job offers, handle disputes, access payments, or change platform settings

### Administrator permissions

Everything Moderators can do, plus:

- Verify government ID, guard card, COI, and training credentials
- Approve or decline job offers
- Handle disputes and suspend or restore users
- View analytics and manage general **Settings** (integrations, homepage messages); job posting approval under **Permissions → Job posting review**
- **Cannot:** access **Payments**, **Payment settings**, **Marketplace agreements**, **Audit log**, or change payment methods

### Director permissions

Everything Administrators can do, plus:

- Full **Payments** pipeline — deposits, payouts, cash overrides, dispute holds
- Edit platform fees in **Payment settings**
- Review **Marketplace agreements** compliance and the **Audit log**
- Manage Moderators and Administrators in **Staff**
- Mark guards and clients as **trusted**
- Place guards on jobs (dispute/safety exception only)

### Founder permissions

Everything Directors can do, plus:

- Change **Payment settings → Payment methods** (Stripe / cash toggles)
- Manage Director accounts
- Ultimate platform governance across all panels
- **Cannot** moderate or suspend other Founder accounts

---

## End-to-end sequence (marketplace job)

```
Client opens Home or Jobs
    → Client posts job with Slide to post job offer
    → Staff opens Applications (job offers)
    → Staff approves listing (job becomes Open)
    → Client opens Jobs and pays by card (Stripe)
    → Guard opens Map and slides to apply
    → Client opens Jobs and selects Approve guard
    → Job becomes Accepted
    → Guard opens Map and slides to arrive on site
    → Guard slides to start shift and completes self-audit
    → Job becomes In progress
    → Client opens Jobs or Live coverage and confirms self-audit photos
    → Guard works shift, uses reports/chat as needed
    → Guard slides to end shift
    → Job becomes Completed
    → Client reviews reports, overtime, and rating
    → Platform auto-releases Stripe payout (~48h); staff override only on dispute hold
```

---

## Quick reference by role

| Guide step | Client page/action | Guard page/action | Staff page/action |
|---------------|--------------------|-------------------|-------------------|
| Open this guide | Homepage **Guide** or account menu → **Guide** | Account menu → **Guide** (after **active**) | Sidebar → **Guide** |
| Account approval / activation | **Home** pending banner; account menu → **Profile** | **Activation screen** — wait for approval, then upload creds; blocked until **active** | **Moderator+** approve application; **Administrator+** verify creds & activate |
| Post marketplace job | **Home → Post job offer** or **Jobs → + Post offer** | — | **Applications** (job offers) |
| Direct guard request | **Guards → guard profile → Send assignment request to [name]** | **Map → Slide to claim job** | **Jobs** |
| Add location | Posting flow → **Use current location** | — | **Jobs → Use current location** when editing location |
| Pay for job | **Jobs → Pay Now** | — | — |
| Apply for job | — | **Map → Slide to apply for job** | — |
| Approve guard | **Jobs → Approve guard** / **Decline guard** | — | Dispute/safety placement only |
| Start job | Watch live location / **Jobs** | **Map → Next Job / Slide to start heading → arrive → start job** | **Map** / **Jobs** |
| Self-audit | **Jobs** or live job → Confirm self-audit photos | Self-audit modal after start job | **Jobs** — view **No Self Audit** flags |
| On-duty messages | **Messages** / job chat | **Message client** / **Messages** | **Messages** |
| Incident/activity reports | **Home → Reports** to review | **Report incident** / **Activity report** | **Incidents** |
| End shift | Watch completion from **Jobs** | **Map → Slide to end shift** | **Jobs** |
| Overtime | **Jobs → Approve overtime $X** or **Dispute charge** | **Jobs → Approve overtime** | **Payments** / **Disputes** |
| Payout | — | **Pay → Send to my bank** | **Payments** — dispute-hold override only (Director/Founder) |
| Support | **Support** → Contact support or File a report | **Support** → Contact support or File a report | **Support** ticket inbox |

---

## Sections & features reference

This section describes each key part of the app — what it contains, what it is for, and how to use it.

---

### Guard activation screen

**Where:** Shown automatically after guard sign-in until account status is **active**

Guards who are **pending** see **Application under review** and can upload the four required credentials on that screen — a COI can be added as an optional document. Staff verify credentials after the application is approved. Guards who are **approved** (but not yet **active**) continue uploading here until staff activate the account.

| Element | What it is |
|---------|------------|
| **Title** | **Application under review** (pending) or **Complete your credentials** (approved) or **Awaiting account activation** (approved, all creds verified) |
| **Subtitle** | Short explanation of what to do next or that staff are finishing activation |
| **Progress bar** | % complete across four requirements: government ID, guard card, mandatory training (PTA/UOF), Continuing Education (32-hour BSIS CE package — 9 courses). A COI is optional and not counted |
| **Credential uploads** | Same upload UI as **Profile → Credentials** — tap each row to add or update documents |
| **Contact support** | Opens the **Activation help** support thread with staff (approved guards only) |

**Account menu while pending/approved:** **Settings** and **Sign out** only — no **Profile** link.

---

### Guard credentials

**Where:**

- **Before active:** Activation screen (inline uploads on the same page).
- **After active:** Account menu → **Profile** → **Credentials** tab (upload permits and training) or **Inventory** tab (equipment and uniforms).

Staff can open **Credentials**, **Inventory**, or **Timesheet** from **Guards → guard detail** to review what the guard carries and verify uploads. Guard timesheet entries are **read-only** — derived from shift clock-in/out audit on completed jobs (guards are independent contractors; staff do not override worked hours).

| Section | What it is |
|---------|------------|
| **Government ID** | State-issued photo ID — required before marketplace eligibility. Upload front, back, live selfie, plus state, number, and expiration. **Staff verify** before the guard can work. |
| **BSIS Guard Card** | California guard license — required to accept field jobs. Upload a document photo. **Staff verify** the card before eligibility is granted. |
| **Certificate of Insurance (COI)** | General liability insurance — required to apply to jobs. Upload your COI. **Staff verify** before the guard can apply. |
| **BSIS Mandatory (PTA/UOF)** | **Mandatory training** — required for activation. Upload Power to Arrest and Appropriate Use of Force as two separate certificates (combined uploads are not accepted). |
| **Continued Education** | Full **32-hour BSIS CE package** — all 9 course certificates (Communication, Public Relations, Observation, Liability/Legal, Officer Safety, Trespass, Evacuation, Crowd Control, Arrest/Search/Seizure). Required after PTA/UOF. Upload each certificate. |
| **8-Hour BSIS Refresher** | Annual renewal course — on BSIS this is labeled **Continuing Education**. Staff may request later. Not required for initial activation. |
| **Other BSIS Training** | Supplemental BSIS courses beyond the 32-hour CE package (Access Control, Driver Safety, Workplace Violence, etc.). Not required for activation. |
| **Permits & armed training** | One section per weapon type (OC spray, baton, TASER, firearm) — permits and weapon-specific training only. Required before listing certified gear in **Inventory**. |
| **Inventory — equipment** | Body cam, flashlight, handcuffs, duty belt, radio, IFAK, vests, gloves, and certified weapons — each item with brand, model, condition, quantity, notes, and photos. Certified items appear only after credentials are verified. |
| **Inventory — uniforms** | Outfit profiles (corporate, tactical, polo, executive protection, hi-vis, event staff, business casual, custom) with a full description and preview photo so clients can request how you dress on assignment. |
| **Medical & safety** | CPR/AED, First Aid, and similar certifications. |
| **FEMA / emergency mgmt** | FEMA ICS and related emergency management credentials. |

**Credential upload rules:**

- Upload a photo or scan of the actual credential document. Staff use the document photo to verify the credential.
- Each credential has its own section — tap any item to open its detail view.
- Staff can tap any item, then **Edit**, to upload or update details on behalf of the guard when you have the document in hand.
- Credentials show a status: **Pending review**, **Verified**, **Rejected**, or **Expired**.
- If staff request a resubmit, the item shows a resubmit-requested notice. Open the item and use **Edit** to re-upload.

**Marketplace eligibility requirements:**

Staff must **verify** (not auto-approve) these before a guard becomes active:

1. **Government ID** — fully on file with photos and details, staff-verified.
2. **BSIS Guard Card** — document photo on file, staff-verified.
3. **Certificate of Insurance** — current COI on file, staff-verified.
4. **Mandatory training** — PTA/UOF on file (or within 48h grace window).
5. **Continued Education** — full 32-hour BSIS CE package on file (all 9 courses, or within 48h grace window).

Optional credentials (firearms permits, medical certs, FEMA, and others) can be added at any time.

**Grace period (48 hours):**

If mandatory training or Continued Education is not on file when the account would auto-activate, a **48-hour grace window** applies automatically. The guard can work during grace. If grace expires before credentials are uploaded, marketplace access may be restricted until they are on file.

---

### Guard status & qualification panel

**Where:** Account menu → **Profile** → guard status card (active guards only)

This panel shows activation status and which credentials are on file. Guards who are not yet **active** use the **activation screen** progress bar and checklist instead.

| Status | Meaning |
|--------|---------|
| **Inactive** | Not yet marketplace-eligible — missing credentials or staff verification. |
| **Pending** | Credentials submitted — awaiting staff verification. |
| **Active** | Staff-verified and marketplace-eligible — can apply to and work jobs. |

The checklist shows each requirement as met, on file, or missing, plus whether each item has been verified by staff.

---

### Guard pay

**Where:** Bottom navigation → **Pay**

When you finish a job, your earnings appear here. Request a payout when jobs are ready to collect.

| Section | What it shows |
|---------|---------------|
| **Ready to collect** | Earnings from finished jobs not yet paid out. Use **Send to my bank** after the auto-release delay. |
| **Already paid** | Total received to date via Stripe bank transfer. |
| **Earnings by job** | Line-by-line breakdown of each job, pay amount, and payout status. |

**Connecting a bank account:**

Open **Pay** and use **Connect bank account** to link Stripe Connect for bank transfers.

**Requesting a payout:**

- **Send to my bank** — transfers available earnings via Stripe after the platform auto-release delay (~48 hours after job completion).

---

### Guard self-audit

**What it is:** A mandatory photo check performed by the guard at the start of each shift — selfie, uniform, and shoes. It confirms the guard arrived prepared and in the correct appearance.

**For guards:** When you start a job, the self-audit modal opens automatically. Take and submit all three photos to start the job. If you need to skip temporarily, use **Skip self audit** (on-site GPS required) — the job is flagged **No Self Audit** until you upload the photos yourself.

**For clients:** Self-audit photos appear in the job detail under **Guard self-audit photos**. Review the photos and tap **Confirm self-audit photos** when they are acceptable.

**For staff:** If a guard skipped the audit, the job shows a **No Self Audit** flag on **Jobs** and **Map** for monitoring. Guards upload their own photos — staff do not add them on the guard's behalf.

---

### Staff onboarding (pending applicants)

**Where:** Shown automatically after staff sign-in until account status is **active**

Staff who apply via **Work at Guardr** can **sign in while pending** and complete onboarding before Director approval.

| Step | What to do |
|------|------------|
| **Application** | Submit role, experience, availability, and contact details at signup |
| **Director review** | Application moves `pending` → `approved` when a Director/Founder accepts the hire |
| **Government ID** | Upload front, back, and selfie (same flow as guard ID verification) |
| **Stripe payouts** | Connect bank account via Stripe Connect for employee compensation |
| **Activation** | Account becomes **active** when ID is verified and Stripe payouts are enabled |

While **pending** or **approved** (checklist incomplete), operations staff only see the onboarding checklist and **Settings** — not ops panels (**Jobs**, **Guards**, etc.).

**Management (Manager, Director, Founder)** skip the activation screen lock but stay **approved** (roster shows Inactive) until government ID is uploaded from **Profile** and verified. Only **Founder** (and legacy **Owner**) may remain **active** without ID so credentials can still be reviewed.

**Reactivation (operations staff):** Government ID is only treated as verified when **front, back, and selfie** photos are on file. Active staff missing photos are bounced to **approved** / **Inactive** and see **Staff reactivation** until ID is uploaded and a Director verifies it. **Newly approved** operations staff see **Staff activation**, not reactivation. Blank management entries no longer appear in **Applications**. **Founder** can still open the staff console so someone can review IDs (avoids a deadlock).

New staff still use **Staff activation** copy. Auto-activation requires photos, not status alone.

---

### Incident reports

**What they are:** Filed by guards during active shifts or at clock-out when something notable happened. Each report covers who was involved, what happened, when and where, why, and how the guard responded.

**For guards:** During an active shift, use **Report incident** to file a report. Complete all fields and submit.

**For clients:** Incident reports appear under **Home → Reports** after they are filed. Open a report to see full details.

**For staff:** All incident reports are visible in **Incidents**. Each report includes the full guard-submitted detail and is shared with the client for review.

---

### Activity reports

**What they are:** Routine notes submitted by guards during a shift to document normal patrol activity, observations, or actions taken.

**For guards:** Use **Activity report** from the active shift controls to add a note. The note is appended to the daily activity log for that job.

**For clients and staff:** Activity log entries appear in the job's report history.

---

### Staff panels reference

#### Guards panel

**Where:** Staff sidebar → **Guards**

The Guards panel lists all field guard accounts. Two filter rows:

- **Armed class:** Unarmed / Light Armed / Armed (default Unarmed)
- **Status:** All / Pending / Approved / Active (default All)

Staff can:

- Search and filter the guard roster.
- Open a guard profile to view credentials, eligibility status, jobs, and contact info.
- Add a new guard account (**Add guard** button on the page).
- Review credentials and verify documents uploaded by the guard (staff cannot edit credential data — guards upload and resubmit).
- **Credentials** tab — full credential catalog plus **Account access** (**Deactivate**, **Block**, **Restore access**). Government ID review is approve/resubmit only; deny pending applications from **Applications**.
- **Edit profile** — Save/Cancel stay pinned at the top while editing; account access and admin actions are hidden until you save or cancel.
- Verify credentials; accounts auto-activate when all four required credentials are verified. Optional COI and additional documents are reviewed but never block.
- Deactivate, block, or restore guard access (Administrator+).

#### Customers panel

**Where:** Staff sidebar → **Customers**

The Customers panel lists all marketplace hiring accounts (personal and business). Two filter rows:

- **Account type:** Personal / Business (default Personal)
- **Status:** All / Pending / Active / Suspended (default All)

Staff can:

- Search and filter the customer roster (Personal vs Business).
- Open a customer profile to view account status, jobs, contact info, and **credential** uploads.
- Add a new customer account (**Add customer** button on the page).
- Approve, suspend, or restore customer access.
- Review customer credentials (approve / reject) — the same items also appear in **Credentials → Customers**.

#### Staff / Team panel

**Where:** Staff sidebar → **Staff**

The Staff panel lists **operations** staff (Support, Moderator, Administrator). Two filter rows:

- **Role:** All / Support / Moderator / Administrator (default All)
- **Status:** All / Pending / Inactive / Active / Suspended (default All)

Staff can:

- View the operations team roster.
- Add new staff accounts (**Add staff** button on the page) — Directors and Founders only.
- Review each member's role — see **Guide → Staff role permissions** for what each tier can do.

Staff accounts manage the platform only and cannot accept field guard jobs.

#### Management panel

**Where:** Staff sidebar → **Management** (Manager, Director, and Founder only)

The Management panel lists executive staff (Manager, Director, Founder). Same two-row filters as **Staff**:

- **Role:** All / Manager / Director / Founder (default All)
- **Status:** All / Pending / Inactive / Active / Suspended (default All)

Profiles on this page are **not visible** to Support, Moderator, or Administrator anywhere in the app (nav, Applications, Credentials, or deep links).

**Add staff** (Manager+) — use the **Add staff** button on this page (not in the sidebar).

#### Applications panel

**Where:** Staff sidebar → **Applications**

The Applications section holds account intake and job-offer review queues. Open a queue to view items and take action.

| Queue | What it holds |
|-------|---------------|
| **Job offers** | Submitted job listings waiting for staff approval before going live. |
| **Guard accounts** | New guard sign-ups — Moderator+ **approve application** (`pending` → `approved`). Guards can upload credentials while pending. |
| **Customer accounts** | New customer sign-ups waiting for staff approval. |
| **Staff accounts** | Staff job applicants via **Work at Guardr** — Director/Founder **approve application** (`pending` → `approved`). Applicant uploads government ID and connects Stripe while pending; account **activates** when checklist is complete. |

When Administrator+ verifies all four required activation credentials, guard accounts **auto-activate** (`approved` → `active`). A missing or expired COI never delays activation.

On phone, the Applications roster fits the viewport — scroll inside the list, not the whole page.

#### Credentials panel

**Where:** Staff sidebar → **Credentials**

Credential verification queue for **guards, staff, and customers**. Approve or reject each upload. Audience tabs: **All**, **Staff**, **Guards**, **Customers**. Status tabs: **All**, **Pending review**, **Pending upload**, **Verified**, and **Rejected**.

**Staff government ID** always appears in this queue. Verified-without-photos shows as **Pending upload** until front, back, and selfie are on file.

**Customers tab:** review customer credential library uploads. Manager+ can edit the **customer credential library** under **Permissions** (Applicable To and Required For per job type). Personal government ID and business representative ID stay always-required.

**Add credential** (Administrator+, **Guards** tab): Use **+ Add credential** at the top of the Credentials page (visible on desktop for all audience filters). Pick a credential type, choose a guard, then complete the upload wizard — credentials added by staff are saved as verified on the guard profile.

Pending guards can also upload activation credentials from their application review screen.

_Note: Guards apply directly to clients for marketplace jobs._

#### Payments panel

**Where:** Staff sidebar → **Payments** (Directors and Founders)

**Guard/client job billing** — every marketplace job follows the same payment path: the client pays, the job runs, then the guard collects pay from their Pay screen. Jobs in Payments are grouped by what needs to happen next.

| Stage | Description |
|-------|-------------|
| **Awaiting client payment** | Client has not paid yet — job ready for Stripe checkout. |
| **Awaiting guard payout** | Job complete — auto Stripe release scheduled; guard collects from **Pay**. |
| **Dispute hold** | Payout blocked by overtime dispute — staff resolve in **Disputes**, then release if needed. |

**Staff employee compensation** (same **Payments** page, staff comp section):

- Weekly revenue-share payout rows per staff member (including **$0** periods)
- Default pool is about **50% of collected platform fees**, split by role (Support lowest → Founder highest; Mod/Admin and Manager/Director sit close)
- **Prop 22 add-ons** — hourly hours × rate and manual bonuses (add-only; no deductions)
- Directors confirm base payout, then finalize after optional adjustments
- Staff clock time is tracked on **Profile → Timesheets**, not on Payments
- Role percents are editable in **Payment settings** (Directors/Founders)

**Payment settings** (Directors and Founders — sidebar → **Platform**):

- **Payment methods** — Card (Stripe) and optional cash (Founder edits methods; Directors view)
- **Platform fees** — two schedules, **Personal** and **Business**. Each table has an account default plus optional per-guard-type rates (flat $/hr or percent)

Live fee tables apply to **new jobs only**. Posted, approved, and contracted jobs keep the `platformFeePerHour` / `guardPay` already saved on that job. Open-contract jobs can still negotiate a different take on that specific agreement. Staff/open-contract recalculation is the only time an existing job's stored fee is rewritten.

#### Incidents panel

**Where:** Staff sidebar → **Incidents**

All incident reports filed by guards across active and completed jobs. Each report includes who, what, when, where, why, and how the guard responded — shared with the client.

On phone, the Incidents list fits the viewport the same way as Applications.

#### Disputes panel

**Where:** Staff sidebar → **Disputes**

Overtime billing disputes and guard vs. client conflicts appear here when they need staff review. Inspect the evidence and resolve contested charges or conflicts.

#### Reports panel

**Where:** Staff sidebar → **Reports** (some configurations label this elsewhere)

Job audits, activity logs, and compliance records. Shows jobs with self-audit photos, checkout audits, and flagged audit issues.

---

### Messages & support

#### Job chat

Each accepted job has a dedicated chat thread between the guard, client, and staff. Job chat opens once a guard is assigned. Staff may monitor or reply to job chats.

#### Guard community chat

Guards on the platform have access to a shared community channel — visible only to guards and staff, not to clients.

#### Contact support

Available from the **Support** sidebar tab for clients and guards. Opens a new support thread with the Guardr operations team. The team responds in the same thread. Approved guards waiting on activation also get an **Activation help** thread automatically — use **Contact support** on the activation screen or open **Support** in the sidebar.

#### File a report

Available from the **Support** sidebar tab for clients and guards. Use for safety concerns, formal complaints, or structured reports that need staff review and follow-up.

---

### Install the app

Guardr ships as the **website** plus **four Android apps** (currently **v1.0.134-beta**, build **234**):

| Product | Who | Install |
|---------|-----|---------|
| **Website** | Everyone — marketing, sign-up; customer/guard **account shell** in a normal browser tab | [guardr.co](https://www.guardr.co) |
| **Guardr PWA (one app)** | Customer, Guard, or Staff — full role experience when **installed** to home screen | Browser **Install** / iOS **Add to Home Screen** — single manifest, not per-role PWAs |
| **Customer APK** | Personal and business clients (field ops) | [guardr.co/download](https://www.guardr.co/download) or account **Downloads** |
| **Guard APK** | Independent contractor guards | Same |
| **Staff APK** | Platform employees (optional mobile ops) | Same |
| **Messenger APK** | Messages & support for any signed-in role | Same — always allowed alongside one role app |

Role APKs do **not** auto-update silently. When a new build ships, use **Settings → App update** in the app or download again from [guardr.co/download](https://www.guardr.co/download).

For map, jobs, and live shifts once you are **active**, use the **installed Guardr PWA** or the **Customer / Guard APK** — a plain browser tab (not installed) stays on the account shell only.

#### APK updates (important)

The full APK does **not** auto-update silently like the lite PWA. When a new build ships:

1. Open the app → account menu → **Update**, or go to **Settings → App update**.
2. Tap **Install update** and confirm when Android prompts.
3. Alternatively use [guardr.co/download](https://www.guardr.co/download) in a browser.

Your account data stays in the cloud — reinstalling does not wipe your profile.

#### Push notifications

| Surface | How it works |
|---------|--------------|
| **PWA / browser** | Web Push (VAPID) — enable in **Settings → Push notifications** |
| **Android APK** | Native Firebase (FCM) — same **Settings** toggle; requires a push-enabled APK build |

After installing or updating the APK:

1. Open **Settings** → **Push notifications**.
2. Turn on **Register this device**.
3. Allow notifications when Android prompts.
4. Tap **Test notification** to confirm.
5. On APK, choose **Notification sound** — **Guardr tone** (walkie chirp) or **System sound** (pick from Android).

Guards can set **quiet hours** and per-alert-type toggles in the same panel.

### Live updates (no refresh needed)

Guardr syncs key data in real time across web, PWA, and APK:

- **Messages** and job chats
- **Notifications** inbox
- **Staff audit log**
- **Live guard location** on active jobs (when sharing is on)

You should not need to pull-to-refresh for these — changes appear when the other party acts.

### System back button

On **mobile, tablet, and desktop**, the system back control works consistently:

| Surface | Back control |
|---------|--------------|
| **Website / PWA** | Browser back button or swipe-back gesture |
| **Android APK** | Hardware back button |

Back closes open sheets and dialogs first (auth, More menu, confirm prompts, message threads, job details), then navigates to the previous in-app page. At the root screen on APK, back minimizes the app instead of force-closing it.

Press back repeatedly to step out of nested views (for example: guard profile → guards list → map tab).

---

## Need help?

- **Clients:** Open **Support** for **Contact support** or **File a report**. Use **Messages** for job chats.
- **Guards:** Open **Support** for **Contact support** or **File a report**. Use **Messages** for job chats. During a shift, use **Message client** for the active job chat.
- **Staff:** Open **Messages** for job/staff chat and **Support** for the ticket inbox. Use **Incidents** and **Disputes** for escalations. Filter this guide by your role: **Moderator**, **Administrator**, **Director**, or **Founder**.
- **This guide:** Clients and guards open the account menu and select **Guide**. Staff select **Guide** in the left sidebar.
- **PDF manuals (print-ready):** Website **Manuals** / [guardr.co/manuals](https://www.guardr.co/manuals) · in-app **Guide → Download PDF manuals** or **Settings → User manuals** · also on pending activation screens. Files: Quick Start, Client, Guard, Staff Ops, and combined binder. Each role manual explains **pay and legal positioning**: clients hire **independent contractors** (not Guardr employees); guards are **contractors** with payout stages and Stripe Connect; staff are **Guardr employees** with revenue-share + Prop 22 hourly add-ons. Source: `docs/user-manuals/*.md` — regenerate with `npm run docs:manuals-pdf`.
