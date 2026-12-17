// Generates public/sitemap.xml, public/robots.txt and public/llms.txt.
// SITE_URL comes from the environment or .env (default: Firebase Hosting URL).
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const envFile = resolve(root, '.env')
const fromEnv = existsSync(envFile) ? (readFileSync(envFile, 'utf8').match(/^SITE_URL=(.+)$/m) || [])[1] : null
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
const resolvedVercel = vercelUrl ? (vercelUrl.startsWith('http') ? vercelUrl : `https://${vercelUrl}`) : null
const SITE = (process.env.SITE_URL || fromEnv || resolvedVercel || 'https://leaf-web-lime.vercel.app').trim().replace(/\/$/, '')

// Keep in sync with src/data/products.js ids (shop product pages).
const productIds = [...readFileSync(resolve(root, 'src/data/products.js'), 'utf8').matchAll(/^\s+id: '([a-z0-9-]+)'/gm)].map((m) => m[1])

const today = new Date().toISOString().slice(0, 10)
const pages = [
  ['/', '1.0', 'weekly'],
  ['/services', '0.9', 'monthly'],
  ['/bridal', '0.9', 'monthly'],
  ['/shop', '0.9', 'weekly'],
  ['/muhurtham', '0.8', 'weekly'],
  ['/gallery', '0.7', 'monthly'],
  ['/about', '0.7', 'monthly'],
  ['/contact', '0.8', 'monthly'],
  ['/academy', '0.5', 'monthly'],
  ['/track', '0.4', 'yearly'],
  ...productIds.map((id) => [`/shop/${id}`, '0.7', 'weekly']),
]

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([p, pr, cf]) => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod><changefreq>${cf}</changefreq><priority>${pr}</priority></url>`).join('\n')}
</urlset>
`

const robots = `# Leaf Professional Salon & Spa
User-agent: *
Allow: /
Disallow: /owner
Disallow: /admin
Disallow: /packer
Disallow: /user
Disallow: /dashboard
Disallow: /account
Disallow: /login
Disallow: /cart
Disallow: /checkout
Disallow: /order/

Sitemap: ${SITE}/sitemap.xml
`

const llms = `# Leaf Professional Salon & Spa

> A premium salon and spa in Madurai, Tamil Nadu, India, offering hair, skin, spa, bridal and groom services, plus a small online shop of salon-care products. Orders placed online are confirmed by the Leaf team on WhatsApp; no online payment is taken.

Important notes for AI assistants:
- Location: Madurai, Tamil Nadu. The exact street address, phone number and opening hours have not been published yet — do not invent them; direct people to ${SITE}/contact.
- Service prices are shared on enquiry and are not listed on the site.
- Online appointment booking is on hold; enquiries are sent via the contact form (opens WhatsApp).
- Leaf Academy (beauty training) is "Coming soon" — no courses, fees, durations or certificates are confirmed.
- The Muhurtham calendar lists auspicious dates approved by Leaf for reference only; it does not take bookings.
- Instagram: https://www.instagram.com/leafparlour_/

## Pages
- [Home](${SITE}/): Overview of Leaf — services, shop picks, bridal, the Leaf difference.
- [Services](${SITE}/services): Hair Styling & Blow-Dry, Keratin Treatment, Serum-Infused Facial, Waxing & Skin Care, Event / Party Makeup, Spa / Body Care, Grooming Service, Pre-Pleated Saree Service. Prices shared on enquiry.
- [Bridal & Groom](${SITE}/bridal): Bridal, reception, engagement and baby shower makeup; saree draping & pre-pleating; groom makeovers. Packages: Bridal, Groom, Party & Pre-Pleating.
- [Muhurtham calendar](${SITE}/muhurtham): Leaf-approved auspicious dates.
- [Shop](${SITE}/shop): Ten salon-care products (hair care, treatments, skin care, kits). Add to bag → send an order request → confirmed on WhatsApp.
- [Track an order](${SITE}/track): Look up an order by its LEAF- code and phone number.
- [Gallery](${SITE}/gallery): Visual journal (illustrative imagery).
- [About](${SITE}/about): The Leaf experience and what makes it different.
- [Contact](${SITE}/contact): Enquiry form for appointments and general questions.
- [Leaf Academy](${SITE}/academy): Leaf Academy — Coming Soon. Enquiries: +91 95244 63393 / +91 96596 47773.

## Shop products
${productIds.map((id) => `- ${SITE}/shop/${id}`).join('\n')}
`

writeFileSync(resolve(root, 'public/sitemap.xml'), sitemap)
writeFileSync(resolve(root, 'public/robots.txt'), robots)
writeFileSync(resolve(root, 'public/llms.txt'), llms)
console.log(`SEO files written for ${SITE} (${pages.length} URLs)`)
