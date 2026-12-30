# Newsletter functions

Double opt-in newsletter signup for predictiontools.directory. One 2nd-gen HTTPS function,
`newsletter`, in `europe-west1`, reached same-origin through Firebase Hosting rewrites:

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/subscribe` | POST | `{ email, topics: ["weekly" \| "monthly" \| "research"], website }` (`website` is a honeypot). Creates the Resend contact as pending (`unsubscribed: true`) in the newsletter segment and emails a signed confirmation link. |
| `/api/confirm?token=…` | GET | Verifies the HMAC token (48 h expiry), marks the contact subscribed, sets the chosen topics (others opted out), and redirects to `/newsletter/confirmed`, or `/newsletter/error?reason=…`. |

Both responses are identical whether or not the address already exists. An already-subscribed
contact is never flipped back to pending by a new signup.

## Secrets (Firebase Secret Manager)

- `RESEND_API_KEY`: a Resend key with **Full access** (Sending access keys cannot manage contacts).
- `NEWSLETTER_SIGNING_SECRET`: random string, e.g. `openssl rand -hex 32`.

```sh
firebase functions:secrets:set RESEND_API_KEY --project pred-tools-dir
firebase functions:secrets:set NEWSLETTER_SIGNING_SECRET --project pred-tools-dir
```

## Deploy (needs the Blaze plan and Tomi's go)

```sh
cd functions && npm ci && npm test && cd ..
firebase deploy --only functions:newsletter,hosting --project pred-tools-dir
```

The function must exist before Hosting is deployed with the `/api/*` rewrites, so deploy the
function first on the first rollout:

```sh
firebase deploy --only functions:newsletter --project pred-tools-dir
firebase deploy --only hosting --project pred-tools-dir
```

Or run the manual GitHub workflow "Deploy newsletter functions" (workflow_dispatch).

## Develop

```sh
cd functions
npm ci
npm test
RESEND_DRY_RUN=1 npm run serve:local   # logs confirmation emails instead of sending
```
