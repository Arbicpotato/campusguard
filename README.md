# CampusGuard: Verify

**Problem:** students get fake internship offers that ask for fees or personal details.

**Solution:** paste the offer and answer three questions. The agent extracts the company and email, applies red-flag rules, searches the web, and searches for complaints only if something looks wrong. It returns a risk level, reasons, sources and a reply draft.

## Run
    npm install
    cp .env.example .env.local   # add your keys
    npm run dev                  # http://localhost:3000

Without keys it still runs using text matching and rules (no web search).

## Deploy (Vercel)
Import the GitHub repo and add the three variables from `.env.example`.

## Limits
- A result is a warning aid, not proof that an offer is real or fake.
- Website links and file uploads are not supported yet.
