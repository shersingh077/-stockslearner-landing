# StocksLearner Improvement Progress

## Full upgrade audit
Status: In progress

- Existing Telegram replacement, logo foundation, index pages, market checklist, VIP structure and chatbot are preserved.
- Supplied `IMG_8159.jpg` was confirmed and copied to `public/stocklearner-official-logo.jpeg`.
- Added public RSS market news, Telegram channel updates, webhook storage and protected post review.
- Added exact VIP prices: 1 Month ₹3,000, 1 Year ₹5,000, Lifetime ₹8,000.

## Task 0 - Audit and research
Status: Done

- Existing Next.js 16, React 19, Supabase and bcryptjs project is present at the expected Desktop folder and uses the correct Git remote.
- Registration, login, dashboard, authenticated support chat, calculators, learning articles, IPO, membership and market checklist pages exist.
- Missing: complete brand asset set, several new index/topic pages, a no-cost FAQ assistant and the requested home-page Telegram/community prominence.
- SEO: canonical domain and Sitemap/Robots exist, but public metadata, logo assets, JSON-LD and internal linking need further consistency.
- Design: premium visual foundation exists, but several dark and dense pages need consistent spacing and mobile testing.
- Security: secrets appear server-side, authentication is session-based and private chat routes should remain protected. Existing uncommitted work must be preserved.

Comparable Indian education/research ideas reviewed: Zerodha Varsity (topic structure), Groww (beginner onboarding), Moneycontrol (market discovery), TradingView India (index widgets), Screener.in (source-led company research). Ideas are adapted only; content remains original.

## Task 1 - Telegram replacement
Status: Done

## Task 2 - Logo and branding
Status: Done

## Task 3 - SEO
Status: Done

## Task 4 - Homepage and key pages
Status: Done

## Task 5 - Market knowledge hub
Status: Done

## Task 6 - Market Today dashboard
Status: Done (manual JSON mode)

- A manually maintained JSON file is configured in `lib/pivotLevels.json` as the lowest-risk no-cost option.
- Pivot formulas, stale-data behavior, official NSE/BSE fallback links and last-updated status are implemented.
- Values remain null until an operator manually verifies and updates official-session inputs.
- TradingView market overview widget and official NSE/BSE fallback links are prepared.
- Pivot levels and live/stale data remain blocked until a data-input method is selected.

## Task 7 - VIP redesign
Status: Done

## Task 8 - Help chatbot
Status: Done

- Phase A FAQ assistant, quick replies, Hindi/English toggle, no-storage privacy notice and safety handoff are prepared.
- `/api/bot` uses input limits and 20 requests-per-minute in-memory rate limiting.
- Optional AI mode variables are documented in `.env.example`; AI mode is not enabled.
- Monthly paid-AI cost and prompt-injection/provider-risk limits require separate approval before enabling.

## Validation
Status: Blocked

- OS sandbox policy blocked build workers from binding a local port and writing `.next/trace`; Turbopack and webpack attempts both stopped cleanly.
- External Google Geist font loading was removed to avoid build-time network dependency.
- Required follow-up in an unrestricted terminal: run `npm run lint`, `npx tsc --noEmit` and `npm run build`.
- Launch readiness: `₹—` placeholders now show "Price on request - chat with us"; pivot JSON contains null values and never exposes sample numbers; market, VIP and chatbot surfaces show the educational-risk disclaimer.
- The local OS sandbox blocks worker port binding and `.next`/Turbopack operations. A real code error has not been identified from lint/type/build output; Vercel may complete the build on its own worker.

## Google Search Console checklist
- Submit `https://stockslearner.online/sitemap.xml`.
- Request indexing for `/`, `/learn`, `/nifty-50`, `/sensex`, `/bank-nifty`, `/market-today`, `/ipo`, `/hi` and `/vip`.
- Validate Organization, Breadcrumb and FAQ rich-result markup with Google Rich Results Test.
- Add the canonical-domain property and confirm `www`/non-www redirect behavior in Search Console.
- Google decides logo appearance; it can take days to weeks.

## Final
Status: Done with environment validation blocked

- Commit pushed: `b54f5202dc2b9af9211b94ea78574f457ada76e3` on `main`.
- GitHub origin: `https://github.com/shersingh077/-stockslearner-landing.git`.
- Live public routes checked: `/`, `/hi`, `/nifty-50`, `/sensex`, `/bank-nifty`, `/market-today`, `/vip`, `/chat`, `/official-sources`, `/sitemap.xml`, `/robots.txt` all returned HTTP 200.
- Logo/icon/manifest URLs returned HTTP 200.
- Live homepage contains `https://t.me/stock_learner3`; the previous channel link was absent from checked live pages.
- `/vip` displays "Price on request" for placeholders and the educational-risk disclaimer.
- `/market-today` shows unavailable pivot data and no sample or invented numbers.
- Vercel CLI is installed but CLI authentication could not complete in this agent session; live fetches confirm public deployment availability.
- Local lint/type/build validation was blocked by sandbox worker/port restrictions. No real code error was identified from the blocked output.
