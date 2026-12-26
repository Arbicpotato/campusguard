# CampusGuard

**Problem:** students get fake internship offers, miss eligibility rules and lose track of deadlines.

**Solution:** one assistant with four modules.
- **Verify:** extracts company and email, applies red-flag rules, searches the web, and searches for complaints only when something looks wrong.
- **Qualify:** AI checks a notice condition by condition against your profile.
- **Discover:** searches official government domains for schemes.
- **Track:** deadlines saved in your browser.

Sign-in, deadlines and history use Supabase with row level security. Only signed-in users can call the AI and search routes.

## Run
    npm install
    cp .env.example .env.local   # add keys
    npm run dev

`TAVILY_LIVE=false` gives sample search results and uses no credits.

## Deploy (Vercel)
Import the repo, add the variables from `.env.example`, set `TAVILY_LIVE=true`.

## Limits
Results are aids, not guarantees. Confirm with the provider. File uploads are not supported yet.
