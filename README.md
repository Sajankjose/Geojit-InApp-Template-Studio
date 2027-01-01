# Geojit In-App Template Studio

Geojit Engage Studio V1.1 — a browser-based campaign builder for Stock of the Month, Stock of the Week and IPO in-app experiences.

## Run locally

No dependencies or build step are required. Serve the `dist` folder:

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. Run the generator tests using Node.js:

```sh
node tests/generator.test.cjs
node --check dist/studio.js
```

## Deployment

Connect this repository to Netlify or another static host. The publish directory is `dist`; no build command is required. See `netlify.toml`. This version uses browser-local storage for campaign drafts, not a centralized database. Restrict staff access separately before using it for internal campaigns.

## Campaign workflow

Choose a template, enter approved figures and copy, upload company assets, configure the optional engagement question and common/custom MoEngage events, test the mobile preview and event inspector, then export HTML or a ZIP containing the HTML, event schema and campaign configuration.

V1.1 uses a decision-first customer flow: approved facts, a concise risk cue and a persistent primary action from the first screen. Details and full risks are immediately accessible; optional preference collection follows Not now. CTA intent and label are tracked, and defer is a separate event. Buy/apply links must lead to the approved product review journey, not execute transactions. Actual purchases or IPO applications must be confirmed by downstream product events. IPO application actions are disabled outside the configured open stage and dates (India time); expired stock research validity dates disable buy actions.

The preview simulates events; the exported HTML calls the MoEngage in-app bridge in the identified user's session. Verify the deployed HTML, event payloads and deep links in an internal MoEngage test campaign on both Android and iOS before going live. Do not publish or commit confidential campaign content, customer data, credentials or exported client-specific configurations to this repository.

The included example content is illustrative only and must not be treated as approved research or a live offer.
