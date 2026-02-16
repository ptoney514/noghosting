# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint via Next.js
```

No test framework is configured.

## Architecture

NoGhosting.org is a Next.js 14 (App Router) application that helps recruiters send AI-generated personalized rejection emails to job candidates. It uses TypeScript, Tailwind CSS, and the `@/*` path alias.

### User Flow

Upload CSV/XLSX → Review & select candidates → Generate AI emails → Review & send

1. **Upload** (`/upload`): Files parsed client-side (PapaParse for CSV, xlsx for XLSX). Column types auto-detected. Data stored in `sessionStorage`.
2. **Review** (`/review`): Candidate status strings mapped to stages (`finalist`, `interviewed`, `screened`, `applied`, `unknown`) via `lib/stages.ts`. Selected candidates saved to `sessionStorage`.
3. **Email Generation** (`/emails`): Settings stored in `localStorage`. Calls `POST /api/generate-emails` which uses Claude Sonnet. Candidates processed in batches of 5 with 500ms delay between batches. AI response parsed for `SUBJECT:` line + body.
4. **Send** (`/sent`): Sends via Resend API (`POST /api/send-emails`), with mailto/CSV-export fallbacks.

### Two-Tier Design

- **Free tier**: No auth or database required. All data stays in browser storage. Core upload→generate→send flow works standalone.
- **Authenticated tier**: NextAuth.js (JWT strategy) with Google OAuth or email magic links. Adds dashboard, settings persistence, email history, feedback/survey systems. Protected routes: `/dashboard`, `/settings`, `/history`.

### Database

Neon serverless PostgreSQL via `@neondatabase/serverless`. No ORM — raw parameterized SQL through `lib/db/client.ts` `query<T>()` helper. Email addresses stored as hashes for privacy.

Key tables: `users`, `org_settings`, `sent_emails`, `feedback_requests`, `feedback_responses`, `survey_responses`, plus NextAuth session tables.

### API Routes (`app/api/`)

- `generate-emails` — Proxies prompt to Claude API; returns mock email if no API key
- `send-emails` — Sends via Resend
- `auth/[...nextauth]` — NextAuth handlers
- `feedback/{validate,submit,respond}` — Candidate feedback request flow
- `survey/{submit,org}` — Anonymous survey submission and aggregation
- `dashboard/{feedback,surveys}` — Recruiter dashboard data
- `settings` — Org settings CRUD
- `history` — Sent email audit log

### Key Business Logic

- `lib/stages.ts` — Maps ATS status strings to candidate stages; provides stage-specific AI prompt guidance
- `lib/ai/emailPrompts.ts` — Constructs Claude prompts with stage context, feedback/survey link placeholders
- `lib/ai/generateEmail.ts` — Batch processing with rate limiting and error handling per candidate
- `lib/parsers/columnDetection.ts` — Pattern-based auto-detection of CSV/XLSX column types (name, email, position, status, date)

### State Management

No external state library. Uses React hooks with `sessionStorage` (workflow data between pages) and `localStorage` (persistent settings).

## Environment Variables

See `.env.example`. Only `ANTHROPIC_API_KEY` is needed for basic dev. Database, auth, and email sending features degrade gracefully when their env vars are missing.
