# Guardr Quick Start

**Anytime. Anywhere. Security, When You Need It.**

Pick the door that matches what you want. Guardr runs **two separate worlds**:

| Marketplace | Guardr company (staff) |
|-------------|------------------------|
| **Clients** hire **independent contractor guards** | **Staff** are **employees** who operate the platform |
| Guards do **not** work for Guardr | Staff do **not** take guard shifts |
| Sign up: **I need security** → Personal or Business, or **I want to work** → licensed guard | Sign up: **I want to work** → **Apply to work at Guardr** |

Open [guardr.co](https://guardr.co) → create account or sign in. Returning marketplace hiring accounts use **Log in as customer** on the role picker.

### Website vs apps (September 2026)

| Where | Customers & guards | Staff |
|-------|-------------------|-------|
| **guardr.co in a browser** | Sign-up, activation, **account shell** (profile, billing, downloads, support) | Full **operations** workspace |
| **Customer / Guard Android app** | Map, jobs, messages, field tools | — |
| **Messenger app** (optional) | Messages & support for your role — not a substitute for the role app | Same |

After you are **active**, run day-to-day coverage from the **Customer** or **Guard** app (install from **Account → Downloads** or the [GitHub Release APKs](https://github.com/TheMarkkBradonCollective/Guardr/releases/tag/v1.1.0-cf-beta) on the Cloudflare beta stack). The website does **not** replace those apps for map, jobs, or live shifts.

**Device rules:** one Guardr **role app** per phone (Guard, Customer, or Staff — pick one). **Messenger** can still be installed. One **account** per device for role apps; signing out does not reset the device.

Current Cloudflare beta release: **v1.1.0-cf-beta** (Android build **110**). Legacy guardr.co release line remains **v1.0.134** (build **234**) until DNS migration.

---

## Path A — I need security (Client)

You hire **licensed independent contractors** through the platform. They do **not** work for Guardr. Choose **Personal** (you pay) or **Business** (the company pays) — that is who contracts, not the type of location.

1. Choose **I need security**, then **Personal** or **Business**, and create a client account.
2. Finish your profile (**Profile**) and upload required **Credentials** (government-issued ID is always required).
3. Wait for staff approval (account **Home** shows pending until approved).
4. Install the **Customer app** from **Downloads** when staff approve you (or anytime after sign-in).
5. In the **Customer app**: **Request security** / **Post job** (or **Guards** → direct request / rebook).
6. After staff approve the listing, **Pay** on the job when prompted.
7. For marketplace jobs: **Approve** or **Decline** guard applications on **Jobs**.
8. During the shift: confirm **self-audit photos**, use **Messages** / **Support** as needed.
9. After the shift: review reports, handle overtime if any, rate the guard.

On the **website**, use the account shell for profile, billing history, APK downloads, and support — not for map or live job control.

**What you pay:** Posted **hourly rate × hours × guards**, plus approved overtime, schedule extensions, and optional tips. Guardr retains a **platform fee** from that rate (separate Personal vs Business tables, per guard type); the guard receives the remainder. Posted jobs keep the fee saved at post time.

Full manual: [Client User Manual](./client-user-manual.md)

---

## Path B — I'm a guard (Independent contractor)

You are an **independent contractor** using Guardr to find clients. You do **not** work for Guardr.

1. Choose **I'm a licensed guard (contractor)** under **I want to work** and create a guard account.
2. On the **activation screen**, upload the four required credentials while staff reviews your application (a COI is optional — add it anytime under Additional documents).
3. Wait for **application approval**, then **credential verification** → **active**.
4. Install the **Guard app** from **Downloads** (website account) or [guardr.co/download](https://www.guardr.co/download).
5. In the **Guard app**: open **Pay** → connect your bank (Stripe Connect).
6. Open **Map** → apply to open jobs or **claim** a direct request.
7. On shift day: head → arrive → start → self-audit → work → end shift.
8. After pay is **released** (~48h typical), collect earnings on **Pay** (bank transfer via Stripe).

**What you earn:** **Guard pay** = client hourly rate minus platform fee (from the client's Personal or Business fee table for that guard type; often around **$5–$6/hr** unless negotiated). You contract **directly with the client** per job.

Full manual: [Guard User Manual](./guard-user-manual.md)

---

## Path C — Apply to work at Guardr (Staff employee)

You are applying for a **Guardr platform job** — not marketplace guard work.

1. Choose **Apply to work at Guardr** (under **I want to work** — not guard or client signup).
2. Submit your staff application (experience, city, work history, availability).
3. Sign back in to finish the **pending checklist**:
   - Application under **Director** review
   - Government ID (front, back, selfie)
   - **Stripe** bank connection for staff pay
4. When complete, your account becomes **active** automatically.
5. Use the staff workspace for your role (Support → Founder).

**How staff are paid:** **Revenue share** of collected platform fees (by role) + **Prop 22 hourly add-ons** from tracked timesheets + optional bonus. **No deductions.** Directors confirm payouts on **Payments**.

Full manual: [Staff Ops Manual](./staff-ops-manual.md)

---

## Download PDF manuals

Print-ready PDFs: [guardr.co/manuals](https://www.guardr.co/manuals/Guardr-User-Manuals-Combined.pdf) · In-app **Guide** → **Download PDF manuals**

---

## Need help?

- In app: **Support** → **Contact support** or **File a report**
- Email: support@guardr.co
- Legal: [Terms](https://guardr.co/legal/terms) · [Privacy](https://guardr.co/legal/privacy)
