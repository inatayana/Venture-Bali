# AGENTS.md — Working Rules for All Agents

> **Version:** 1.0.1
> **Audience:** AI agents and human developers working on BaliWild
> **Status:** MUST FOLLOW. If a rule here conflicts with any other doc, this file wins.
> **Last Updated:** 2026-12-08 — Added Dual Storefront Architecture lock

## 1. Required Reading (in order)

1. `docs/PROJECT_STRUCTURE.md` — folder layout, conventions, tech stack
2. `docs/DEVELOPMENT_WORKFLOW.md` — Git flow, branch naming
3. `BaliWild_PRD_PPS.md` — product requirements and phases
4. `docs/REFUND_POLICY.md`, `docs/NO_SHOW_POLICY.md` — business rules that affect code
5. `docs/TECH_DECISION_LOG.md` — approved stack, database provider, deployment targets
6. `docs/TEAM_WORKING_AGREEMENT.md` — single sources of truth, guardrails, DoD
7. `docs/DEPLOYMENT_STRATEGY.md` — how the app is actually deployed (Vercel now, VPS later)
8. `docs/AI_AGENT.md` — agent tools, session handling, content wizard rules
9. `docs/BRAND_GUIDELINES.md` — BaliWild name, wordmark, palette, voice and migration checklist
10. `docs/RUNBOOK_DEPLOY.md` — deploy, seed and recovery procedure; read before any migration or "it's broken" incident
11. `docs/V1_2_EXPANSION_BLUEPRINT.md` — **LOCKED** V1.2.0 expansion roadmap (Pillars A/B/C: Multi-Pax Waiver, Live Field Dispatch, Zero-Commission Ambassador); read before any V1.2.0 work; do NOT begin implementation until V1.0 is live on `main`
12. `docs/ITINERARY_BUILDER_BLUEPRINT.md` — **LOCKED** 3-pillar product architecture + Smart 5-Corridor Geo-Routed Itinerary Builder (`/itineraries`, Gate 2 V1.2+); read before any Pillar 2/3 onboarding or itinerary work
13. `docs/BALIWILD_LONG_TERM_VISION.md` — **LOCKED** Long-term vision, 5 growth engines, release gate discipline; read before any planning or architecture work

Do not start work before reading the section relevant to your task.

## 1b. Master Blueprints & Long-Term Vision (MUST READ)

Before starting **any** work, read the relevant blueprint(s) below. These are the canonical, locked architectural documents for BaliWild's evolution:

1. `docs/BALIWILD_LONG_TERM_VISION.md` — **Long-term vision, 5 growth engines, release gate discipline.** Read first for overall context.
2. `docs/V1_2_EXPANSION_BLUEPRINT.md` — **Pillars A/B/C:** Multi-Pax Digital Waiver, WhatsApp Live Field Dispatch, Zero-Commission Field Ambassador QR. Read before any V1.2.0 work.
3. `docs/ITINERARY_BUILDER_BLUEPRINT.md` — **3-pillar product architecture + Smart 5-Corridor Itinerary Builder** (`/itineraries`, all-inclusive door-to-door transport). Read before any Pillar 2/3 onboarding or itinerary work.

**⛔ Gate discipline:** No new Prisma schema migrations (`BookingParticipant`, `FieldNote`, `Ambassador`, itinerary models) are permitted before V1.0 is live on `main`. See `docs/BALIWILD_LONG_TERM_VISION.md §3`.

## 1c. CTO Architectural Alignment — Locked Rules (MUST FOLLOW)

These rules are locked by CTO order and apply to all BaliWild development:

1. **Canonical Promo Code (`TRYBALI2026`):** All references to `BALITRIP2026` are replaced with `TRYBALI2026` (20% off, synced via `scripts/update-coupon.mjs`).
2. **Lean Mobile-First & WhatsApp-First:** 100% mobile-first web/PWA + WhatsApp Cloud API. NO separate native iOS/Android apps, NO separate driver GPS apps, NO biometric e-KYC, NO self-service vendor extranets. Conflicts with Strict Vendor Masking and lean infrastructure.
3. **Accelerated 2027 Execution Cadence:** V1.0 launch now → Q1 2027 (V1.1: Pillars 2+3, TRYBALI2026 Alumni Pass, Next-Day Upsells) → Q2 2027 (V1.2.0: Pillars A/B/C + `/itineraries`) → Q3 2027 (V2.0: B2B Portal + Weather Control).
4. **Hold All Feature Coding:** No new feature work until `origin/staging` (`ccb4945`) is merged to `main` and `baliwild.com` V1.0 is live.

## 2. Mandatory Workflow (every task, no exceptions)

1. Work on a branch, never directly on `main` (see §5).
2. Do ONE phase or task at a time. Do not mix unrelated changes.
3. Before every commit, ALL of these must pass from the repo root:
   ```bash
   npm run lint        # zero errors
   npm run typecheck   # zero errors
   npm test            # all tests pass
   ```
4. Commit with a conventional commit message (see §6).
5. Push to `origin` immediately after commit (backup policy).

## 3. Definition of Done

A task is DONE only when:
- [ ] `lint`, `typecheck`, and `test` all pass
- [ ] New/changed behavior has tests where applicable
- [ ] Any change touching DB, seed, or environment is verified live: `npm run db:seed` succeeds on an empty database AND `npm run smoke` passes against the running app
- [ ] No secrets, `.env`, or build artifacts in the commit
- [ ] Docs updated if behavior or structure changed
- [ ] Committed AND pushed to GitHub

## 4. Forbidden Actions

- NEVER commit `.env`, API keys, tokens, or credentials (use `.env.example` as template)
- NEVER force-push, rebase published branches, or delete branches you don't own
- NEVER commit directly to `main`
- NEVER change `prisma/schema.prisma` without a proper migration and updating docs
- NEVER add/remove npm dependencies without explicit approval from the owner
- NEVER disable or weaken lint rules, type checking, or tests to make them pass
- NEVER invent env vars not documented in `.env.example`

## 5. Git & Branching

- Production branch: `main` (protected, deploys automatically)
- Branch naming (from `docs/DEVELOPMENT_WORKFLOW.md`):
  - `feature/short-desc`, `bugfix/issue-desc`, `hotfix/issue-desc`, `release/vX.Y.Z`
- Always branch from latest `main`: `git checkout main && git pull && git checkout -b feature/...`
- Merge via PR with squash only (when repo protections are enabled)

## 6. Commit Messages

Conventional Commits format:

```
<type>(<scope>): <short summary in present tense>

Types: feat | fix | docs | chore | refactor | test | ci
Examples:
  feat(booking): add date validation to BookingForm
  fix(refund): correct 30-day cutoff calculation
  docs: add SECURITY_PROTOCOL.md
```

- One logical change per commit
- Commit only after all checks pass (§2.3)

## 7. Secrets & Environment

- All env vars used in code MUST be listed in `.env.example` (no real values)
- Real secrets live ONLY in local `.env` (git-ignored) or the host's secret manager
- If a secret is ever committed: report it immediately, rotate the key, never just delete the file

## 8. Code Style Quick Rules

- TypeScript strict mode, no `any` (per `docs/PROJECT_STRUCTURE.md`)
- Import order: external → `@/` internal → relative → type-only
- Use `zod` for input validation on all API routes and webhooks
- UI changes must be responsive (mobile-first) and use existing components in `src/components/ui/`

## 9. Product Guardrails

- BaliWild ONLY sells the 9 adventure mega categories (`src/lib/taxonomy.ts`, `docs/SEO_TAXONOMY.md`). NEVER add hotels, flights, pure transport, or restaurants.
- Product titles MUST pass `src/lib/titleValidator.ts` (45–60 chars, keyword in first 25, Title Case, forbidden words, no emoji) — see `docs/PRODUCT_TITLE_CONSTITUTION.md`.
- NEVER expose "BaliWild" brand name in product titles, meta titles, or slugs.
- NEVER expose vendor/partner names or partnership structure to customers (see `docs/OPERATION_CONTRACT.md`).
- Booking modes are Self Drive (default), Shared Transfer, and Private Transfer only — never separate products/SKUs (see `docs/BOOKING_ARCHITECTURE.md`).
- All prices stored as IDR integers; USD is display-only via the config rate.

## 10. When Something Is Unclear

If instructions conflict, or a task is ambiguous:
1. Stop before writing code
2. Ask the owner a specific question
3. Document the decision in the relevant doc once answered
