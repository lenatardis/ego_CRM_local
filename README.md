# Ego CRM – order management for a bedding manufacturer

A working CRM for taking customer orders: customers, bedding sets built in a price calculator, stock items, bills and online payment, Nova Poshta delivery – plus an AI assistant that answers from the demo's own data. The original backend was shut down; the app now runs entirely in the browser and shares its data with a companion ERP.

**[Open the live demo →](https://lenatardis.github.io/ego_CRM_local/)** · companion ERP: [live](https://lenatardis.github.io/ego_ERP_local/) · [repo](https://github.com/lenatardis/ego_ERP_local)

Demo logins are on the sign-in page (pick a manager, the fields fill in). All data is fictional. Ukrainian and English, desktop and phone.

![An order's Status page with the AI assistant: the set's production stage comes from the ERP](docs/screenshots/crm-assistant.jpg)

## What you can try

- **Take an order:** "Order +" → customer and source → add a bedding set in the calculator; the price comes from the source's price list.
- **Get paid:** on Status set up bills and copy the customer's order link; as the customer, pay online or upload a transfer receipt (which the manager then confirms) – once the bills are paid, the order is Paid.
- **Ship it:** create a Nova Poshta waybill (a snapshot of the real directory: 30 cities, 1668 branches) and print it.
- **See the ERP at work:** order 4240 is being packed in the ERP – finish packaging there ("Go to ERP", log in as the packer) and it is Ready to ship here.
- **Ask the assistant:** "What's going on with order 4240?", "How much is a single satin set for Instagram?", "Why can't I delete this order?"

## Screenshots

| | |
|---|---|
| ![Order list](docs/screenshots/crm-orders.jpg) | ![Status page with bills, discount and waybill](docs/screenshots/crm-order-status.jpg) |
| Orders: mine, all, recently viewed, favourites | Status: bills, discount, waybill, payment status |
| ![Bedding set calculator](docs/screenshots/crm-calculator.jpg) | ![The cart on a phone](docs/screenshots/crm-phone.jpg) |
| Calculator: fabric, size, variant, components and options | The same app on a phone |

## How it works

- **Backend in the browser.** [Mock Service Worker](https://mswjs.io/) answers about 55 API endpoints with the business rules: order and payment statuses, discounts, delete guards, set pricing, delivery. The app still makes its ordinary API calls; the mock layer was added in TypeScript after the original server was gone.
- **Two apps, one data layer.** The CRM and the [ERP](https://github.com/lenatardis/ego_ERP_local) share orders, customers, bills, sources, prices and production status on one origin: a receipt approved in the ERP marks the order paid here, a price changed there is charged by this calculator.
- **AI assistant.** A chat on the staff pages answers questions about the visitor's own data and how the CRM works. Its lookups run in the browser against the same API, read only, so it sees every change; a small serverless function ([ego_assistant](https://github.com/lenatardis/ego_assistant)) holds the Gemini key, searches the help by meaning and enforces usage limits.
- **Private sandbox per visitor.** Every visitor starts from the same seeded data, and every change stays in their own browser.
- **No running costs.** GitHub Pages, deployed by GitHub Actions on every push; the assistant runs on the free tiers of Vercel, Neon and Gemini.

Stack: React 18, Create React App, Redux Toolkit, React Router, i18next; mock layer: MSW, TypeScript; assistant: Gemini via a Vercel Function.

## Run locally

```bash
npm install
npm start                # http://localhost:3000/ego_CRM_local/
CI=false npm run build
npm run check:shared     # files shared with the ERP repo are identical (needs it next to this one)
npm run check:i18n       # missing English texts
```

Both apps on one origin, sharing data: `npm run same-origin` (see `scripts/same-origin.mjs`). The assistant shows only when the build has its address: put `REACT_APP_ASSISTANT_URL=http://localhost:3100/api/chat` in `.env.local` and run the function from `ego_assistant` (`npm run dev`).
