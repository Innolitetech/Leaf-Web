# Leaf Professional Salon & Spa — website redesign

Multipage React site for Leaf, Madurai: salon pages, a 10-product order-request shop, a
display-only Muhurtham calendar, Leaf Academy "coming soon", and a role-based staff
dashboard. New orders reach Leaf on WhatsApp through a Cloud API bot.

The theme is unchanged from the current site (Luxury Botanical Editorial: emerald,
forest, gold, ivory, sage · Cormorant Garamond + DM Sans).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # writes sitemap.xml / robots.txt / llms.txt, then builds to dist/
npm run preview
```

With no Firebase settings in `.env` the site runs in **demo mode**: accounts, orders, stock
and the calendar are kept in this browser's localStorage, so every flow can be tried
without a backend. Demo accounts (password `leaf1234`) can be filled from each login page:

| Portal | Email | What it shows |
| --- | --- | --- |
| Owner | owner@leaf.demo | Everything: revenue, any status change, products, team, settings |
| Admin | admin@leaf.demo | Day-to-day orders, products, calendar, packers |
| Packer | packer@leaf.demo | Packing station: confirmed → packing → packed → dispatched, no prices |
| Customer | user@leaf.demo | Own orders, timeline, cancel while still "requested" |

Dashboard → Settings → "Reset demo data" restores the sample state.

## Scope (as agreed)

| Area | In this build |
| --- | --- |
| Main salon website | Home, Services, Bridal & Groom, Gallery, About, Contact |
| Shop | Catalogue, product pages, bag, order request, order tracking |
| Muhurtham calendar | Displays dates supplied by Leaf. No booking. |
| Leaf Academy | Coming-soon page only |
| Appointment booking | On hold. The contact form opens WhatsApp instead. |
| Billing software | Separate project |

The 10 products, prices and stock and the demo calendar dates are **samples**. Replace them
from the dashboard. Phone number and opening hours are left as "to be confirmed" until Leaf
supplies them.

## Roles

Roles are Firebase Auth custom claims (`role`), mirrored to `users/{uid}.role` for display.
Firestore rules and Cloud Functions enforce them; the UI only hides what a role can't do.

- **Owner**: set once with the bootstrap script. Can move an order to any status,
  add/delete products, assign Admin/Packer/Customer, and change store settings.
- **Admin**: assigned by the Owner. Follows the normal order flow, edits products and the
  calendar, and manages Packers.
- **Packer**: assigned by an Owner or Admin. Sees only confirmed → dispatched orders.
- **Customer**: signs up on the site. Can place order requests, track them, and cancel before confirmation.

Everyone signs in through the single `/login` page and is routed automatically to `/dashboard` (Owner, Admin, Packer) or `/account` (Customer) based on their assigned role.

## Order flow

```
customer bag ─► order request (status: requested)
   │  onOrderCreated: re-prices from Firestore ─► WhatsApp alert to Leaf
   ▼
confirmed (stock reserved) ─► packing ─► packed ─► dispatched ─► delivered
   └─► cancelled (stock released if it was reserved)
```

Every status change goes through the `setOrderStatus` function. The customer gets a WhatsApp
update, and staff can also reply to the bot:

```
CONFIRM LEAF-XXXX    CANCEL LEAF-XXXX    PACKING / PACKED / DISPATCHED / DELIVERED LEAF-XXXX
STATUS LEAF-XXXX     (anyone; customers only see orders placed with their own number)
```

Staff are recognised by the phone number on their Leaf profile.

## Going live on Firebase

1. **Create the project** (Blaze plan, which Cloud Functions require). Enable Authentication
   → Email/Password and Google and Firestore (region `asia-south1`). Add a Web app.
2. **Web config.** Copy `.env.example` to `.env` and fill in the `VITE_FIREBASE_*` values,
   `SITE_URL` and `VITE_WHATSAPP_NUMBER`.
3. **Project link.** Copy `.firebaserc.example` to `.firebaserc` and set the project id.
4. **WhatsApp Cloud API** (Meta Business → WhatsApp → API Setup):
   ```bash
   firebase functions:secrets:set WHATSAPP_TOKEN          # permanent system-user token
   firebase functions:secrets:set WHATSAPP_APP_SECRET     # Meta app secret (webhook signatures)
   firebase functions:secrets:set WHATSAPP_VERIFY_TOKEN   # any string you choose
   cp functions/.env.example functions/.env               # phone number id, owner number, templates
   ```
   Meta only allows free-form messages within 24 hours of the recipient last messaging the
   bot. For reliable alerts, get two templates approved and name them in `functions/.env`.
   Suggested template bodies are in that file.
5. **Deploy:**
   ```bash
   cd functions && npm install && cd ..
   firebase deploy        # hosting (builds first), firestore rules + indexes, functions
   ```
6. **Webhook.** In Meta → WhatsApp → Configuration, set the callback URL to
   `https://asia-south1-<project-id>.cloudfunctions.net/whatsappWebhook`, set the verify
   token from step 4, and subscribe to `messages`.
7. **First Owner and catalogue.** Easiest: put the owner's email in `OWNER_EMAILS` in
   `functions/.env` before deploying, then sign in on the site with **Continue with Google**.
   The `onUserCreated` function promotes that account to Owner (verified emails only), then
   seed the catalogue from Dashboard → Products. Or, without that, sign up on the live site
   with the owner's email, then run:
   ```bash
   cd functions
   gcloud auth application-default login
   OWNER_EMAIL=owner@example.com PROJECT_ID=<project-id> npm run bootstrap
   ```
   Sign out and back in at `/login`. Then set Leaf's WhatsApp number in
   Dashboard → Settings, add a phone number to each staff profile, and invite Admins and
   Packers from Dashboard → Team. Each must create a customer account first.

Known limit: Packers can't see prices in the dashboard, but Firestore rules work per
document, so a Packer who queries an order directly still receives its price fields. If
that matters, move prices into a sub-collection readable only by Owner and Admin.

## SEO files

`scripts/generate-seo.mjs` runs before every build and writes `public/sitemap.xml`,
`public/robots.txt` and `public/llms.txt` from `SITE_URL`. Staff, account and cart routes are
disallowed and set to `noindex`.

## Project map

```
src/
  data/        site copy (from Content.md), products, roles & permissions
  lib/         backend switch (demo | firebase), store hooks, WhatsApp helpers
  motion/      Lenis + GSAP, logo loader, Spectral Tiles (OGL), Ribbon Type, Ribbon Trail cursor
  components/  Border Trail, GlareHover / FlexCarousel / GradientASCII (React Bits), product art
  layout/      pill header, footer with CTA ring, Leafy assistant
  pages/       public pages + shop + login portals
  dashboard/   overview, orders, products, calendar, team, settings
functions/     Cloud Functions: order alerts, status changes, tracking, roles, WhatsApp webhook
firestore.rules, firestore.indexes.json, firebase.json
```

Add a real hero film at `public/media/hero.mp4` (H.264, about 8–12 s, under 6 MB, muted loop).
Until then the Spectral Tiles hero uses the salon photograph.
"# Leaf-Web" 
