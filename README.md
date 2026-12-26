# CampusGuard

**Problem:** students get fake internship offers, miss eligibility rules and lose track of deadlines.

**Solution:** one assistant with four modules.
- **Verify:** extracts company and email, applies red-flag rules, searches the web, and searches for complaints only when something looks wrong.
- **Qualify:** AI checks a notice condition by condition against your profile.
- **Discover:** searches official government domains for schemes.
- **Track:** deadlines saved to your account.

Sign-in, deadlines and history use Supabase with row level security. Only signed-in users can call the AI and search routes.

## Interface
- White theme with an animated logo opener that moves into the header as you scroll.
- Page transitions on links, buttons, and the browser's Back and Forward buttons.
- Interactive examples on the home page: tap phrases, warning signs, conditions, sites, deadlines and records. Nothing there is saved.
- A warning-sign strip, floating sketches, and a robot in the corner that waves, gives tips, reacts to risky results and opens a short FAQ when tapped.
- Animations are reduced when the device asks for reduced motion.

The UI code is in `app/ui/` and `app/globals.css`.

## Hidden extras
- Type `scam` outside a text box.
- Scroll to the very bottom of the home page.
- Tap a floating sketch.

## Browser extension
Set `SITE` in `extension/background.js`, open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick the `extension` folder.

## Community reports
Run `supabase/reports.sql` once. New reports stay hidden until `approved` is set to true in the Supabase Table Editor.

## Run
    npm install
    cp .env.example .env.local   # add keys
    npm run dev

`TAVILY_LIVE=false` gives sample search results and uses no credits.

## Deploy (Vercel)
Import the repo, add the variables from `.env.example`, set `TAVILY_LIVE=true`.

## Limits
Results are aids, not guarantees. Confirm with the provider. Uploads accept PNG, JPG, WEBP and PDF under 3 MB. Hindi and Marathi text is machine translated.
