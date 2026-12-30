# Prediction Tools Directory

The definitive open-source index of tools, platforms, and analytics for the prediction market ecosystem.

![License](https://img.shields.io/github/license/tgel0/prediction-tools-directory)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)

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
