# Executive Summary

SecretVault is a developer-first, fully-managed secrets management platform built for startups (0-50 engineers). It solves a critical problem: most startups manage API keys, database passwords, and credentials insecurely across scattered `.env` files, GitHub Actions secrets, and email.

## Market Opportunity

| Metric | Value |
|--------|-------|
| Market Gap | HashiCorp Vault is enterprise-only; no lightweight SaaS exists for developer teams |
| TAM | $1-3B (growing 15% CAGR) |
| Y1 Revenue Target | $250K-400K |
| First-Mover Window | 12-18 months before enterprise consolidation |
| Time to MVP | 20 weeks |

## Why This Works

- Every startup has this problem (real pain, daily use)
- High willingness to pay ($50-200/month for managed solution)
- Low CAC potential (organic, community-driven growth)
- Defensible positioning (developer UX is a moat)
- Proven tech stack (FastAPI + PostgreSQL = industry standard)

## Current State

GitHub reports **6M+ secrets leaked annually** (exponential growth).

Startups manage secrets across:
- GitHub Actions secrets UI (basic, no audit trail)
- Email
- Notion/Slack (worst practice)
- LastPass team vault (wrong tool)

## Pain Points

| Pain | Severity | Market Size |
|------|----------|-------------|
| No centralized secret vault | Critical | 100% of startups |
| No audit trail (compliance risk) | High | 70% of startups |
| Manual secret rotation | High | 80% of startups |
| No CI/CD integration | High | 90% of startups |
| Onboarding friction (Vault) | Medium | 40% considering vault |
| No mobile emergency access | Medium | 50% of startups |

## Competitive Analysis

| Competitor | Strengths | Weaknesses | Price |
|------------|-----------|------------|-------|
| HashiCorp Vault | Enterprise-grade, audit trail, rotation | Complex, self-hosted, overkill for startups | $5K+/mo |
| Infisical | Free, GitHub Actions support, good UX | Community-maintained, limited integrations | $25/mo |
| Doppler | Polished, team-friendly | Expensive, less developer-first | $19-99/mo |
| 1Password Business | Simple, SSO, device sync | Priced for individuals, not teams | $10/mo/user |
| GitHub Secrets | Built-in, free | No audit trail, no rotation, no sync | Free |

## TAM Breakdown

- **Addressable**: 50,000 startups (0-50 engineers) globally
- **Serviceable**: 10,000 startups (US + EU tech hubs)
- **Capturable Y1**: 250-400 customers (5-10% penetration)

## Pricing Tiers

| Tier | Price | Secrets | Target |
|------|-------|---------|--------|
| Free | $0/mo | 10 | Funnel top (1,000+ signups) |
| Team | $59/mo | 500 | 80-150 customers |
| Enterprise | $199/mo | Unlimited | 20-50 customers |

## Growth Projections

- **Q1**: Launch + 50 customers ($2K MRR)
- **Q2**: 150 customers ($5K MRR)
- **Q3**: 250 customers ($8K MRR)
