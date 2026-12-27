# CampusGuard

A student assistant that checks internship offers, explains eligibility, finds official schemes and tracks deadlines.

Built for AI Agent Hackathon 2026 by Cosmicraft Labs (open innovation track).

**Live app:** https://campusguard-arbicpotato.vercel.app

![CampusGuard demo](docs/demo.gif)

*Recorded with demo data: sign-in, AI and search are simulated.*

## Problem
Students meet fake internship offers, confusing eligibility rules and missed deadlines.

## Features
| Module | What it does |
|---|---|
| **Agent** | Paste any offer or notice. The agent picks the check to run, then offers to save the deadline. |
| **Verify** | Paste or upload an offer. Get a risk level, reasons, sources and a reply draft. |
| **Qualify** | Paste or upload a notice. Each condition is checked against your profile. |
| **Discover** | Searches `gov.in`, `nic.in` and `aicte-india.org` for schemes and internships. |
| **Track** | Saves deadlines, shows how many are due this week and links to Google Calendar. |
| **History** | Reopens earlier checks without running them again. |
| **Reports** | Students report scam offers. Reports appear only after review. |

Verify can also open the offer's link (public addresses only), check domain age (under 180 days adds 2 points), search for registration records and flag UPI IDs (4 points). It also checks that the sender's email domain has a mail server (2 points if not). After a high-risk result it drafts a report, which is sent only if you approve it. **Opportunity hunter** on Discover searches official sites, reads pages and drops what you do not qualify for.

Also included: a sample scam offer, live progress steps, Hindi and Marathi translation, WhatsApp sharing, a WhatsApp bot and a browser extension.

## How Verify works
```mermaid
flowchart TD
  A[Offer text or file] --> B[Hide Aadhaar-like numbers]
  B --> C[Gemini extracts company and email]
  C --> D[Red-flag rules]
  D --> E[AI picks the next check]
  E --> F[Official website, complaints or student reports]
  F --> E
  E -- Finish or 7 steps --> H[Risk level, reasons, sources]
```
The AI chooses which checks to run and shows a reason for each. The risk level comes only from fixed rules. Gemini can also point out a payment request, a request for banking secrets or a no-interview selection, in any language, but it counts only if the words it quotes are in the message. The website check always runs, and if Gemini fails the standard searches run instead.

| Warning sign | Points |
|---|---|
| Asks for money | 4 |
| Daily pay for liking or watching (task scam) | 4 |
| Gives a UPI ID for payment | 4 |
| Mentions OTP, CVV, UPI PIN or bank password | 4 |
| Free email address | 2 |
| Selected without interview or test | 2 |
| Shortened link | 2 |
| Address imitating a well-known company | 2 |
| Email domain differs from the company website found | 2 |
| Pressure to act quickly | 1 |
| First contact on WhatsApp or Telegram | 1 |
| Email domain has no mail server | 2 |
| Google Form application | 1 |

4 or more points is **High risk**, 2–3 is **Be careful**, below 2 is **No major red flags found**.

## Built with
Next.js, React, Gemini API, Tavily search, Supabase (sign-in and database) and Vercel.

## Run locally
    npm install
    cp .env.example .env.local   # add your keys
    npm run dev

Open `http://localhost:3000`. `TAVILY_LIVE=false` gives sample search results and uses no credits. Run tests with `node test.mjs`.

To use your own Supabase project, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_KEY`, and create the `tasks` and `activity` tables with row level security (their SQL is not in this repo). Then run `supabase/reports.sql`.

## Deploy (Vercel)
Import the repo, add the variables from `.env.example` and set `TAVILY_LIVE=true`.

## Browser extension
1. Set `SITE` in `extension/background.js` to your live address.
2. Open `chrome://extensions` and turn on Developer mode.
3. Choose **Load unpacked** and pick the `extension` folder.
4. Select offer text on any page, right-click and choose **Check with CampusGuard**.

## WhatsApp bot
Send an offer's text and get the risk level and reasons. It uses the red-flag rules with Gemini reading the message, without company search or file reading. It runs on Meta's WhatsApp Cloud API. With Meta's test number, only phones you add as recipients can use it.

1. At [developers.facebook.com](https://developers.facebook.com), create an app with WhatsApp.
2. Under **API Setup**, copy the **Phone number ID** and an access token, and add your phone under **To**. The temporary token expires, so generate a new one before a demo.
3. Set `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_APP_SECRET` (from the app's basic settings) and `WHATSAPP_VERIFY_TOKEN` (any phrase) on Vercel, then redeploy.
4. Under **Configuration > Webhook**, enter `https://your-site/api/whatsapp` and the verify token, then subscribe to **messages**.
5. Send an offer to the test number.

## Privacy
- WhatsApp messages pass through Meta and are sent to Google Gemini. CampusGuard does not store them.
- Uploaded files and pasted text are sent to Google Gemini. Company names and search details are sent to Tavily.
- History stores your pasted text and profile details in Supabase, with Aadhaar-like numbers hidden.
- Remove ID and bank details before uploading: numbers inside files are not hidden before Gemini reads them.

## Limits
- Results are warnings, not proof. Confirm with the provider.
- Uploads: PNG, JPG, WEBP or PDF under 3 MB.
- Translations are machine made.
- Company search can match a different firm with a similar name.

## Future scope
Email deadline reminders and more languages.

## Accuracy
30 made-up offers (15 scam, 15 genuine) in `evals/cases.mjs`. Rules only, without Gemini or web search: **26 of 30 correct**, 11 of 15 scams caught, no false alarms. The cases were written by the same assistant that helped write the rules, and the rules were tuned on these cases, so treat this as a regression check, not real-world accuracy.

    node eval.mjs
    node --env-file=.env.local eval.mjs --gemini

Verify also asks one question when the company name is missing or the result is borderline, and Opportunity hunter shows each step as it happens.
