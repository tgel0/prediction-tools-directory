# Prediction Tools Directory

An independent open-source directory of prediction market tools. Discover, compare, and explore the ecosystem.

![License](https://img.shields.io/github/license/tgel0/prediction-tools-directory)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-FF4F1A.svg?style=flat-square)

[![predictiontools.directory](https://predictiontools.directory/og-image.png?v=2)](https://predictiontools.directory)

## 🚀 About

**PredictionTools.directory** aims to be the central hub for discovering the rapidly growing ecosystem of prediction market tools. From trading terminals and analytics dashboards to news aggregators and automation bots, we track it all.

The directory is built with **SvelteKit** and designed to be fast, responsive, and community-driven.

## 🛠️ Tech Stack

- **Framework**: SvelteKit
- **Styling**: Tailwind CSS
- **Deployment**: Firebase Hosting (Static)
- **Data**: Static JSON (`src/lib/data/tools.json`)

## 🤝 How to Contribute

We welcome contributions from the community!

### Add a New Tool
The fastest way to get a tool added is to open a Pull Request.

1.  **Fork** the repository.
2.  Edit `src/lib/data/tools.json`.
3.  Add your tool object to the array (see schema below).
4.  Submit a **Pull Request**.

Alternatively, you can [Open an Issue](https://github.com/tgel0/prediction-tools-directory/issues/new?template=tool_request.yml) and request a tool be added.

### Data Schema
```json
{
  "id": "tool-slug",
  "name": "Tool Name",
  "slug": "tool-slug",
  "shortDescription": "One-line summary for cards (max 120 chars)",
  "description": "2-3 sentence description of the tool",
  "category": "Platforms | Trading Terminals | AI Agents & Bots | Data & Analytics | News & Signals | Infrastructure & APIs",
  "url": "https://...",
  "xUrl": "https://x.com/handle",
  "xHandle": "@handle",
  "websiteName": "Human Readable Name",
  "tags": ["Tag1", "Tag2"],
  "pricing": "Free | Freemium | Paid | Custom",
  "pricingDetails": "Freeform description of the pricing model",
  "access": "Public | Waitlist | Invite-only",
  "status": "active | inactive | acquired | shut-down",
  "acquiredBy": "tool-id (if acquired)",
  "addedDate": "2026-03-01",
  "lastVerified": "2026-05-01",
  "blockchain": ["Polygon", "Solana"],
  "supportedMarkets": ["Polymarket", "Kalshi"],
  "compareWith": ["polymarket", "kalshi"],
  "eligibility": "Who can open an account, with a source and a date",
  "apiAccess": "Whether there is a documented API, with a source and a date",
  "goodFor": ["Short reason to pick it"],
  "notGoodFor": ["Short reason it is the wrong fit"],
  "platform": ["Web", "iOS", "Android", "Telegram", "Discord", "Twitter"],
  "features": ["Feature One", "Feature Two"],
  "isPromoted": false
}
```

### Category listing order

Category pages and the homepage directory ("Explore the index") order listings automatically
from objective data the directory already stores. On the homepage this applies to the default
"All" view, every category filter and every market filter. The "New this week" table remains
ordered by newest additions. There is no manual tier or override:

1. Promoted tools (`isPromoted: true`) first.
2. Active tools, highest listing score first.
3. Inactive tools last (`status` other than `active`, or `isActive: false`).

The listing score is out of 10 and adds up several inputs:

| Input | Points |
| --- | --- |
| Own X account (`xUrl` present) | +2 |
| Polymarket Builder activity (`signals.json`): rank 1-10 / 11-50 / other ranked | +2 / +1.5 / +1 |
| Listed `features` | +0.4 each, up to 5 (+2) |
| `supportedMarkets` | +0.5 each, up to 3 (+1.5) |
| `pricingDetails` present | +1 |
| `apiAccess` present | +0.5 |
| `lastVerified` within 30 / 90 days of the newest `lastVerified` in `tools.json` | +1 / +0.5 |

The Polymarket Builder signal only covers Polymarket builders, so it is a bonus: a tool without one
gets 0 for that input and is never marked down for it. Makers can improve their placement by keeping
their listing complete (features, supported markets, pricing details, API access) and by adding their
official X account. Tools with the same score are ordered alphabetically by name, so the ordering is
deterministic. The score is not shown on the site. The logic lives in `src/lib/data/listing-order.ts`.

`compareWith` lists the tool slugs this record has a researched comparison page against. Two rules:
declarations must be mutual (both records list each other, enforced by `npm run validate:data`), and a
pair is only declared when there is keyword-demand evidence for it — never add one on a hunch. Each
declared pair is rendered from the two records into `/compare/<a>-vs-<b>` (slugs in alphabetical
order), linked from both profiles and added to the sitemap automatically. `/compare/polymarket-vs-kalshi`
is the one hand-written page; it keeps its canonical slug and is excluded from the generated template.

## 🏃‍♂️ Running Locally

```bash
# Clone the repo
git clone https://github.com/tgel0/prediction-tools-directory.git

# Install dependencies
npm install

# Start dev server
npm run dev
```

## 📄 License

MIT © [Prediction Tools Directory](https://github.com/tgel0/prediction-tools-directory)

## 🕘 Directory history (events)

Every change to a listing is kept as an event in `src/lib/data/events/`, one file per day named
`YYYY-MM-DD.json`. Each file holds an array of events. The history was backfilled from the git
history of `tools.json` (all events marked `automated`), and it is shown as a "Recent activity"
log on each tool page. The raw data is also published at `/data/events.json`.

### Event schema

```json
{
  "id": "2026-12-28-polyquant-access_changed-aed682c",
  "toolSlug": "polyquant",
  "type": "access_changed",
  "field": "access",
  "oldValue": "Invite-only",
  "newValue": "Public",
  "summary": "Access changed from Invite-only to Public",
  "occurredAt": null,
  "observedAt": "2026-12-28T14:09:22-03:00",
  "source": "https://github.com/tgel0/prediction-tools-directory/commit/aed682cb1985dcc9d8db2087c6f52111ab38cff5",
  "verification": "automated"
}
```

| Field | Meaning |
| --- | --- |
| `id` | Stable, unique id. Generated ids are `<day>-<toolSlug>-<type>[-<field>]-<commit>`. |
| `toolSlug` | The tool's `slug` in `tools.json`. Removed tools are allowed if their history has a `removed` event. |
| `type` | One of `added`, `removed`, `status_changed`, `acquired`, `renamed`, `pricing_changed`, `access_changed`, `field_changed`, `verified`. |
| `field` | Optional. The `tools.json` field that changed (`pricing+pricingDetails` when both changed together). |
| `oldValue` / `newValue` | Optional. The value before and after the change. |
| `summary` | Short human-readable line shown in the activity log, e.g. "Pricing information updated". |
| `occurredAt` | When the change actually happened, if known (`YYYY-MM-DD` or ISO timestamp); otherwise `null`. For `added`, the tool's `addedDate`. |
| `observedAt` | When the change was observed or recorded (`YYYY-MM-DD` or ISO timestamp with offset). Its calendar day in Europe/Berlin must match the file name. |
| `source` | URL supporting the event: a commit, PR, issue, changelog or post. |
| `verification` | `automated` (detected from a diff) or `manual` (checked by a person). |

The activity log sorts by `occurredAt`, falling back to the day of `observedAt`, newest first, and
shows the latest five events.

**Verifications:** each tool keeps only its latest `verified` event. When a new verification is
recorded, it replaces that tool's previous `verified` event, so routine re-verification sweeps don't
pile up. `npm run validate:events` fails if a tool has more than one `verified` event. Daily files
that end up empty are deleted.

### Recording events

Events are recorded automatically. On every push to `main`, the deploy workflow
(`.github/workflows/firebase-hosting-merge.yml`) diffs `tools.json` between the commit that `main`
pointed to before the push and the new head, whatever the source of the change (maintainer commits,
merged contributor pull requests, or edits in the GitHub UI). It writes the resulting events with
`verification: "automated"`, the commit date of the change as `observedAt`, and the merged pull
request URL (or the commit URL) as `source`. The site is then built and deployed with those events,
and the workflow commits the new or changed files in `src/lib/data/events/` back to `main` as
`grokbot-tomi <grokbot@tomigelo.com>` with the message `Record directory events [skip ci]`.

You can still record events yourself, for example to review or edit the summaries in a pull request:

```bash
npm run events:record            # compares the working tree with HEAD (or HEAD~1 if already committed)
npm run events:record -- --dry-run
npm run events:record -- --base origin/main
```

The script writes events to `src/lib/data/events/<day>.json` (today for local runs) and skips events
that are already recorded, so it is safe to run twice. If you commit events together with your
`tools.json` change, the workflow on `main` detects them and does not record them again. A new
`verified` event replaces the tool's previous one. `npm run validate:events` (part of `npm run ci`)
checks the files; if `tools.json` changed in the latest commit without matching events, it prints a
warning but does not fail, so pull requests are never blocked by missing events.
