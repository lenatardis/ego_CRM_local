# Ego CRM - live demo

CRM of Ego, a textile business: orders and suborders, customers, kit calculator, product cart with prices by order source, payment bills, Nova Poshta delivery and waybills, global search, and customer pages (order by link, online payment, receipt upload).

- **CRM (this repo):** https://lenatardis.github.io/ego_CRM_local/
- **ERP (linked app):** https://lenatardis.github.io/ego_ERP_local/ - repo [ego_ERP_local](https://github.com/lenatardis/ego_ERP_local)

Demo logins are shown on the sign-in page. All data is fictional. Ukrainian and English.

## How it works

The original backend was shut down, so the CRM was restored as a working demo whose backend runs inside the browser.

- **Backend in the browser.** [Mock Service Worker (MSW)](https://mswjs.io/) answers about 55 API endpoints. The app code still makes ordinary API calls to its usual paths; a service worker answers them with the real business rules (order and payment statuses, discounts, delete guards, kit pricing, delivery).
- **Two apps, one data layer.** The CRM and the ERP are served from one origin and share orders, customers, payment bills, sources, prices and production status through `localStorage`. A bill approved in the ERP marks the order paid here; a price changed in the ERP is charged by the CRM calculator.
- **Consistent data.** A versioned store with a generation id: when the shared data is reset, each app drops the private records that pointed at it, so nothing refers to data that no longer exists.
- **Seed generated from code.** Demo data comes from a seeded random generator, identical in both repos (`src/mocks/shared/`, checked by `npm run check:shared`), so every visitor starts from the same data. Nova Poshta uses a snapshot of the real directory (30 cities, 1668 branches).
- **Built for real use.** The service worker is woken up again after Chrome stops it in an idle tab, and a new deploy is picked up on the next visit instead of a stale bundle.
- **Private sandbox per visitor.** Every change stays in the visitor's own browser; nobody can break the demo for anyone else.
- **No running costs.** Static hosting on GitHub Pages, deployed by GitHub Actions on every push to `master`.

Stack: React 18, Create React App, Redux Toolkit, React Router, MSW, i18next.

## Run locally

```bash
npm install
npm start                # http://localhost:3000/ego_CRM_local/
CI=false npm run build
npm run check:shared     # shared seed identical to the ERP repo (needs it next to this one)
npm run check:i18n       # missing English texts
```

To see the CRM and the ERP share data locally, run both under one origin with `npm run same-origin` (see `scripts/same-origin.mjs`).
