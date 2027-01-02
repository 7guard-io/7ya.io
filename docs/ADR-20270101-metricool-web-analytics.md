# ADR: Metricool website measurement — 2027-01-01

Status: implementation proposed; live verification pending.

The owner supplied the Metricool Web JavaScript connection identifier and explicitly requested integration. Use the canonical Cloudflare Pages artifact, with the build-time injector after GA4 and before the immutable artifact manifest. Do not change DNS, provider secrets, or the existing authorized build and social snapshot model.

## Privacy and scope
- Metricool documentation describes the Web tracker as cookieless, aggregate visit measurement, recording page URL and country without storing a visitor IP. See https://help.metricool.com/use-of-cookies-in-metricool-v5dg7 and https://help.metricool.com/why-dont-the-numbers-match-between-metricool-and-google-analytics-d89hl.
- 7YA adds an explicit, reversible opt-in for this provider. The localized footer control is separate from existing GA4; it does not govern any other service. The browser stores only a local allow/decline choice for Metricool. No SDK network request before allow. GPC/DNT override the allow choice.
- Exact production origin https://7ya.io only. No collection on preview or localhost. Skip query strings and fragments, redirect/noindex pages, API, chat, admin, control, membership and other sensitive system routes. No custom user identifiers, event properties, replay, profiling, political segmentation or provider credentials. No forced choice or blocked navigation.
- Provider-documented visit measurement is not an independently audited privacy or legal-compliance certification. Do not combine Metricool and GA4 counts as unique reach, or use traffic for political profiling.
- Browser suppression may reduce counts; analytics are not retroactive. No change to existing GA4, social provider access, or public content projections.

## Tests and live release gate
Run node --test scripts/test-metricool-web.mjs, npm run release:gate, verify Cloudflare Preview (no vendor requests), and verify the exact live deployment commit via /deploy-meta.json. On canonical origin, validate consent UI, one asynchronous be.js request only after opt-in, expected tracker request with the owner-provided public identifier, refusal and persistent withdrawal. Confirm the Web connection in Metricool's UI. Until observed, mark live data and connection as pending, not zero. No synthetic production events besides the minimal owner-authorized verification visit.

## Rollback
Revert the integration commit or select the previous verified Cloudflare Pages deployment; the preexisting GA4 injector and analytics remain unchanged. Confirm current live release marker before and after rollback. Do not touch account settings or DNS.
