# TalentBuddy AI

Next.js + Supabase + Claude API, deployed on Vercel.

## Setup (10 minutes)
1. Supabase: SQL Editor, paste and run `supabase/schema.sql`.
2. Copy `.env.example` to `.env.local` and fill in SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY, SESSION_SECRET.
3. `npm install` then `npm run dev` to test locally.
4. Push to GitHub, import the repo in Vercel, add the same env vars, deploy.

## Notes
- Login is a temporary access code (ACCESS_CODE). LinkedIn login comes later via Supabase Auth.
- Payment is mocked (`PAYMENTS_MODE=mock`, `app/api/pay/mock/route.ts`). Replace with a real gateway and a verified webhook that sets plan_active, cycle_start, cycle_end and resets gens_used and spent_paise.
- Cost ledger: every model call logs tokens and cost in `usage_events`. A user is capped at 100 builds or Rs 211 (`CYCLE_BUDGET_PAISE`) per cycle, whichever comes first. Check real cost per CV in `usage_events` and tune `USD_INR` and the budget.
- If the API rejects the `effort` parameter, set CLAUDE_EFFORT=none.
- Never commit `.env.local`. Rotate any key that has been shared in chat.

## Upgrading an existing database (templates)
Run once in the Supabase SQL Editor:
```sql
alter table cvs add column if not exists template text not null default 'modern';
```
