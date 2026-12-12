# StockLearners

StockLearners is a Next.js App Router website for stock-market education in
India. It includes the existing Supabase-backed account, chat and manually
managed VIP flows, plus SEO landing pages, educational guides, trust/legal
pages, consent-gated analytics, an RSS feed and a generated sitemap.

The canonical production domain is `https://stockslearner.online`.

## Stack

- Next.js 16 App Router, React 19 and TypeScript
- Tailwind CSS 4
- Supabase for existing account and application data
- Vercel for hosting

## Run locally

1. Install Node.js and npm.
2. Copy `.env.example` to `.env.local` and fill in the required values.
3. Install dependencies and start the development server:

   ```bash
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

To verify a production build locally, run:

```bash
npm run build
npm run start
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Yes | Server-side Supabase access; keep private |
| `SESSION_SECRET` | Yes | Server-side signing secret; generate a unique random value |
| `ADMIN_PASSWORD` | Yes | Admin login password |
| `TELEGRAM_BOT_TOKEN` | No | Private Telegram bot token used for incoming support alerts |
| `TELEGRAM_ADMIN_CHAT_ID` | No | Private Telegram user/group chat ID for support alerts |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` | No | Google Analytics ID; loads only after consent |
| `NEXT_PUBLIC_META_PIXEL_ID` | No | Meta Pixel ID; loads only after consent |

Never commit `.env.local` or put server secrets in `NEXT_PUBLIC_*` variables.
The Supabase secret key is privileged and must only be used by server code.

## Client support

- A new, empty Supabase project needs the schema migrations applied in filename
  order: `20261017190000_core_schema.sql`, then
  `20261017200000_support_chat.sql`. The first migration creates the `clients`
  and `chat_messages` tables required by the existing registration, login,
  VIP/investment and chat routes; it also creates the private
  `payment-screenshots` storage bucket. The second adds support conversation
  tracking, read state, rate limiting and admin listing.
- Create the project in the Supabase organization that owns this site and name
  it `stockslearner`. Select Mumbai (`ap-south-1`) if available and suitable for
  the account; save the generated database password in a password manager.
  Project creation and migration application are manual and are not performed
  by this repository.
- These migrations are for a fresh project only. They do not transfer existing
  client accounts, chat history, VIP/investment records or uploaded files from
  another Supabase project. Keep the current project configured until a
  separately planned data migration has been completed and checked.
- Tables have RLS enabled and deny direct `anon`/`authenticated` database
  access. The existing app uses server-verified signed cookies and server-only
  `SUPABASE_SECRET_KEY`; API routes enforce client ownership and admin sessions.
  Do not expose that key to browser code.
- For a new project, set `NEXT_PUBLIC_SUPABASE_URL` to its project URL and
  `SUPABASE_SECRET_KEY` to its server-only Supabase secret key. Keep the
  existing `SESSION_SECRET` and `ADMIN_PASSWORD` values stable until an
  independently approved rotation. Telegram alert variables remain optional.
- `/chat` is the authenticated client support conversation, reusing the existing
  client login and the `chat_messages` table. Clients can only read messages
  associated with their signed server-issued session.
- `/admin/support` is protected by the existing admin session and lists
  conversations, unread client messages, status, search, history and replies.
- The floating Support button links to website chat, WhatsApp
  (`+91 72320 22212`) and Telegram (`@prime_stocks`), plus the new
  StocksLearner community channel (`@stock_learner3`).
- Support status and persistent rate limiting require the support migration
  at `supabase/migrations/20261017200000_support_chat.sql` to be applied to the
  new Supabase project before release. It seeds conversation summaries from
  any `chat_messages` already in that project and does not remove or rewrite
  those messages.
- Telegram notifications are optional until a bot is created, added to the
  support chat/group and the two server-only variables above are configured.
- Live updates currently use authenticated polling because the site uses its
  own signed cookies rather than Supabase Auth sessions. Client and admin pages
  refresh messages/conversations every five seconds.

## Important routes

- `/` and `/hi` — English and Hindi landing pages
- `/learn` and `/learn/[slug]` — original educational articles
- `/news` — official source directory; no third-party live feed is connected
- `/market-today` — official market-checklist, not a generated quote report
- `/stock` and `/stock/[symbol]` — selected static company references
- `/screener` — selected company directory filter, not a financial ranking
- `/sector` and `/sector/[slug]` — sector explainers and linked companies
- `/ipo` — IPO verification guide with official source links
- `/nifty-levels-tomorrow` — index-level research checklist, no generated levels
- `/nifty-50`, `/sensex`, `/bank-nifty` — original index learning guides
- `/official-sources` — NSE, BSE, SEBI and RBI source directory
- `/watchlist` — browser-local stock bookmarks, not synced to an account
- `/calculators` — SIP, lump-sum, CAGR, brokerage, margin, position-size and
  retirement illustrations
- `/feed.xml`, `/robots.txt`, `/sitemap.xml` — feed and crawler endpoints
- `/about`, `/contact`, `/privacy`, `/terms`, `/disclaimer`, `/refund-policy`
- `/login`, `/register`, `/dashboard`, `/chat`, `/admin`,
  `/admin/support` — account and support areas

The RSS feed contains educational guides, not news. Live quotes, licensed news
feeds, automated market reports, backend-synced watchlists, online payment
processing, email campaigns, lead capture and market alerts are not yet
connected; do not present sample or unverified data as live market information.

## Deploy to Vercel

1. Link this repository to the existing `stockslearner-landing` Vercel project.
2. Add the required environment variables in Vercel Project Settings for the
   Preview and Production environments that need them.
3. Confirm `stockslearner.online` and `www.stockslearner.online` are assigned
   to this project and that HTTPS is active.
4. Deploy through the project's normal Git integration or Vercel CLI.
5. After deployment, check the canonical domain, then submit
   `https://stockslearner.online/sitemap.xml` in Google Search Console.

Configure analytics IDs only if the relevant account is active. Have the draft
privacy, terms and refund notices reviewed against actual operator practices
and applicable law before treating them as final policies.
