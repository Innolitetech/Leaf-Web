// ─────────────────────────────────────────────────────────────
// Leaf Professional Salon & Spa — site content
// All photography URLs are right-sized Unsplash placeholders; replace
// with verified Leaf salon photography before full public launch.
// ─────────────────────────────────────────────────────────────

const u = (id, w = 960, q = 78) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`

export const img = {
  blowdry: u('photo-1562322140-8baeececf3df', 880),
  hairWash: u('photo-1595476108010-b4d1f102b1b1', 880),
  luxInterior: u('photo-1633681926022-84c23e8cb2d6', 1600, 80),
  luxInteriorMobile: u('photo-1633681926022-84c23e8cb2d6', 960, 76),
  barber: u('photo-1605497788044-5a32c7078486', 880),
  bridal: u('photo-1519741497674-611481863552', 1000),
  interiorMirrors: u('photo-1600948836101-f9ffda59d250', 1100),
  tools: u('photo-1527799820374-dcf8d9d4a388', 880),
  toolsHands: u('photo-1595475884562-073c30d45670', 1000),
  team: u('photo-1559599101-f09722fb4948', 1000),
  wash: u('photo-1634449571010-02389ed0f9b0', 880),
  beard: u('photo-1503951914875-452162b0f3f1', 960),
  manicure: u('photo-1610992015732-2449b76344bc', 880),
  stoneMassage: u('photo-1600334129128-685c5582fd35', 880),
  nails: u('photo-1607779097040-26e80aa78e66', 880),
  barberTools: u('photo-1621605815971-fbc98d665033', 880),
  colour: u('photo-1522337360788-8b13dee7a37e', 880),
  facial: u('photo-1570172619644-dfd03ed5d881', 880),
  interiorBW: u('photo-1560066984-138dadb4c035', 1000),
  spaOil: u('photo-1544161515-4ab6ce6db874', 960),
  brushes: u('photo-1516975080664-ed2fc6a32937', 960),
  interiorChairs: u('photo-1521590832167-7bcbfaa6381f', 1100),
}

/**
 * Hero media slot. Set `video: '/media/hero.mp4'` once a real muted loop film
 * is added to public/media/hero.mp4; leaving it null avoids broken media fetches.
 */
export const heroMedia = {
  video: null,
  poster: img.luxInterior,
  posterMobile: img.luxInteriorMobile,
}

export const brand = {
  name: 'Leaf Professional Salon & Spa',
  short: 'Leaf',
  location: 'Madurai, Tamil Nadu',
  instagram: 'https://www.instagram.com/leafparlour_/',
  instagramHandle: '@leafparlour_',
  summary: 'Hair, skin, spa, bridal artistry and everyday grooming brought together in one calm Madurai salon.',
  tagline: 'Unisex | Natural | Trusted',
  since: 2016,
  email: 'leafprofessional2016@gmail.com',
  phone: '+91 95244 63393',
  phones: [
    { display: '+91 95244 63393', tel: '+919524463393', wa: '919524463393' },
    { display: '+91 96596 47773', tel: '+919659647773', wa: '919659647773' },
  ],
  hours: null,
  address: null,
}

export const nav = [
  { label: 'Home', to: '/' },
  {
    label: 'Services',
    to: '/services',
    match: ['/services', '/bridal', '/muhurtham'],
    children: [
      { label: 'All services', to: '/services' },
      { label: 'Bridal & Groom', to: '/bridal' },
      { label: 'Transformations', to: '/services#transformations' },
      { label: 'Muhurtham calendar', to: '/muhurtham' },
    ],
  },
  {
    label: 'Shop',
    to: '/shop',
    match: ['/shop', '/cart', '/checkout', '/track', '/user', '/account', '/order'],
    children: [
      { label: 'All products', to: '/shop' },
      { label: 'Your bag', to: '/cart' },
      { label: 'Track an order', to: '/track' },
      { label: 'My orders', to: '/user' },
    ],
  },
  { label: 'Gallery', to: '/gallery' },
  {
    label: 'Leaf',
    to: '/about',
    match: ['/about', '/academy'],
    children: [
      { label: 'About Leaf', to: '/about' },
      { label: 'Our Founder', to: '/about#founder' },
      { label: 'Leaf Academy', to: '/academy' },
    ],
  },
  { label: 'Contact', to: '/contact' },
]

/**
 * Service menu. `price` and `duration` are left null until Leaf confirms them;
 * the site shows "Price on enquiry" / "Confirmed at booking" while they are null.
 * Fill in e.g. price: '₹1,200' or '₹1,200 – ₹2,500', duration: '45 mins'.
 */
export const services = [
  { slug: 'hair-styling', category: 'Hair', title: 'Hair Styling & Blow-Dry', short: 'Wash, blow-dry styling and a setting finish.', detail: 'Wash, blow-dry styling, and setting finish.', price: null, duration: null, who: 'Unisex / All clients', notes: 'Length & thickness may affect time/cost.', image: img.blowdry, tint: '#234E42' },
  { slug: 'keratin-treatment', category: 'Hair', title: 'Keratin Treatment', short: 'Smoothing and frizz-control hair treatment.', detail: 'Smoothing and frizz-control hair treatment.', price: null, duration: null, who: 'Hair clients (after check)', notes: 'Hair condition & length assessed first.', image: img.hairWash, tint: '#0B4035' },
  { slug: 'serum-facial', category: 'Skin / Beauty', title: 'Serum-Infused Facial', short: 'Deep cleanse, targeted serum infusion and glow finish.', detail: 'Deep cleanse, targeted serum infusion, and glow finish.', price: null, duration: null, who: 'Unisex / All clients', notes: 'Tailored to skin type.', image: img.facial, tint: '#4F6358' },
  { slug: 'waxing-skin-care', category: 'Skin / Beauty', title: 'Waxing & Skin Care', short: 'Hair removal and soothing post-care.', detail: 'Hair removal and soothing post-care.', price: null, duration: null, who: 'Unisex / All clients', notes: 'Patch/skin check if sensitive.', image: img.manicure, tint: '#69583A' },
  { slug: 'event-makeup', category: 'Makeup', title: 'Event / Party Makeup', short: 'Occasion makeup application and styling.', detail: 'Occasion makeup application and styling.', price: null, duration: null, who: 'Clients / Guests', notes: 'Add-ons available: lashes, hair, draping.', image: img.brushes, tint: '#69583A' },
  { slug: 'spa-body-care', category: 'Body / Spa', title: 'Spa / Body Care', short: 'Relaxing body or spa treatment.', detail: 'Relaxing body or spa treatment.', price: null, duration: null, who: 'Unisex / All clients', notes: 'Ask us for the current spa menu.', image: img.stoneMassage, tint: '#234E42' },
  { slug: 'grooming', category: 'Grooming', title: 'Grooming Service', short: 'Precision grooming and finish.', detail: 'Precision grooming and finish.', price: null, duration: null, who: 'Men / Unisex', notes: 'Ask us for the full list of grooming services.', image: img.barber, tint: '#0B4035' },
  { slug: 'saree-pre-pleating', category: 'Other', title: 'Pre-Pleated Saree Service', short: 'Saree pleating, pinning and traditional draping.', detail: 'Saree pleating, pinning, and traditional draping.', price: null, duration: null, who: 'Clients / Bridal party', notes: 'Advance booking recommended.', image: img.bridal, tint: '#4F6358' },
]

/** Bridal, groom & occasion packages. Fill price/duration once confirmed. */
export const packages = [
  {
    slug: 'bridal',
    name: 'Bridal Package',
    for: 'Bride',
    includes: ['HD bridal makeup', 'Hair styling', 'Traditional draping'],
    price: null,
    duration: null,
    consultation: 'Consultation & trial available on request.',
    notes: 'Book dates early for peak season.',
  },
  {
    slug: 'groom',
    name: 'Groom Package',
    for: 'Groom',
    includes: ['Groom makeup / grooming', 'Event styling'],
    price: null,
    duration: null,
    consultation: 'Consultation available on request.',
    notes: 'Customisable per event schedule.',
  },
  {
    slug: 'party-pre-pleating',
    name: 'Party & Pre-Pleating',
    for: 'Family / Saree',
    includes: ['Occasion makeup', 'Styling', 'Pre-pleated saree services'],
    price: null,
    duration: null,
    consultation: 'Consultation if needed.',
    notes: 'Group slots available on request.',
  },
]

/** Muhurtham calendar settings. Dates themselves are published from the Owner/Admin portal. */
export const muhurthamCalendar = {
  year: 2027,
  confirmedBy: 'Leaf Professional Salon & Spa team / management',
  source: 'Client-approved Tamil Muhurtham calendar list',
  disclaimer: 'Dates are for reference. Please verify exact Panchangam/Muhurtham timings with your family priest or astrologer before finalising.',
}

/** Leaf Academy — Coming Soon copy. Set launch to e.g. 'June 2027' once confirmed. */
export const academy = {
  heading: 'Leaf Academy — Coming Soon',
  teaser: 'Exciting beauty and grooming training updates coming soon from Leaf Professional Salon & Spa.',
  button: 'Stay Tuned',
  launch: null,
}

/** Main service areas featured on the homepage. */
export const featuredServices = [
  'Hair Care & Styling',
  'Skin & Beauty Treatments',
  'Bridal & Event Makeup',
  'Relaxing Body & Spa Therapies',
  'Grooming',
]

/** Founder content for the About page. */
export const founder = {
  name: 'Abirami',
  role: 'Founder, Leaf Professional Salon and Spa',
  photo: '/founder-abirami.jpg',
  intro: "Hi, I'm Abirami, the Founder of Leaf Professional Salon and Spa.",
  story: [
    'With a passion for beauty, wellness and self-care, I started Leaf in 2016 with a simple dream — to help every individual feel confident, look beautiful and embrace their natural beauty.',
    'At Leaf, we believe beauty is not just about appearance, but about well-being. Our goal is to provide personalised care with safe, high-quality products, expert techniques and a warm, family-like experience.',
    'Your trust is our strength, and your happiness is our inspiration.',
  ],
  values: ['Natural Care', 'Safe & Trusted', 'Personalised Attention', 'Wellness First'],
  closing: ["Thank you for being a part of our journey.", "Together, let's explore the hidden beauty..."],
}

export const transformationFilters = ['All', 'Haircuts', 'Hair Treatments', 'Hair Colour', 'Styling']
export const transformations = [
  { id: 1, title: 'Soft dimensional waves', category: 'Styling', image: img.colour },
  { id: 2, title: 'A clean layered finish', category: 'Haircuts', image: img.barber },
  { id: 3, title: 'Warm colour, quiet shine', category: 'Hair Colour', image: img.blowdry },
  { id: 4, title: 'Care that restores texture', category: 'Hair Treatments', image: img.wash },
  { id: 5, title: 'The polished blowout', category: 'Styling', image: img.hairWash },
  { id: 6, title: 'Movement through every layer', category: 'Haircuts', image: img.beard },
]

export const occasions = [
  'Bridal makeup',
  'Reception makeup',
  'Engagement looks',
  'Baby shower makeup',
  'Saree draping & pre-pleating',
  'Groom makeovers',
]

export const pillars = [
  { title: 'Consultation before technique', copy: 'Every appointment starts with a quiet conversation about your hair, skin and comfort so nothing feels rushed.' },
  { title: 'Hair, skin & bridal under one roof', copy: 'From routine cuts and restorative spas to full bridal and groom preparation, everything happens in one calm studio.' },
  { title: 'Measured, modern craft', copy: 'Considered colour, clean lines and skin-first makeup finishes built to look effortless in person and in photographs.' },
  { title: 'Unhurried hospitality', copy: 'A quiet, attentive space in Madurai designed to let you step out of the rush of the day.' },
]

export const academyCourses = [
  { title: 'Hair Styling', copy: 'Build your eye for shape, finish, sectioning and everyday salon styling technique.' },
  { title: 'Professional Makeup', copy: 'Master skin preparation, tone matching and occasion-ready bridal and editorial makeup.' },
  { title: 'Beautician Training', copy: 'Develop a broad foundation across salon care, hygiene standards and client consultation.' },
]

export const galleryFilters = ['All', 'Hair', 'Makeup', 'Bridal', 'Groom', 'Skin & Spa', 'Training']
export const galleryItems = [
  { id: 1, category: 'Hair', title: 'Soft movement', image: img.colour },
  { id: 2, category: 'Hair', title: 'Salon styling', image: img.blowdry },
  { id: 3, category: 'Makeup', title: 'Polished complexion', image: img.brushes },
  { id: 4, category: 'Bridal', title: 'Bridal details', image: img.bridal },
  { id: 5, category: 'Groom', title: 'Groom preparation', image: img.beard },
  { id: 6, category: 'Skin & Spa', title: 'Restorative spa ritual', image: img.stoneMassage },
  { id: 7, category: 'Training', title: 'Practice with purpose', image: img.toolsHands },
  { id: 8, category: 'Hair', title: 'Colour study', image: img.hairWash },
  { id: 9, category: 'Skin & Spa', title: 'Facial care', image: img.facial },
  { id: 10, category: 'Groom', title: 'Clean tailored finish', image: img.barber },
  { id: 11, category: 'Skin & Spa', title: 'Hand & nail care', image: img.manicure },
  { id: 12, category: 'Training', title: 'Tools of the craft', image: img.tools },
]

export const appointmentServices = ['Hair', 'Makeup & Styling', 'Skin & Spa', 'Bridal & Groom']

export const contactFaqs = [
  {
    q: 'How are salon service prices shared?',
    a: 'Service pricing depends on hair length, treatment type and customisation, so we share tailored quotes directly on WhatsApp or during an in-salon consultation. All retail product prices are listed clearly in the Shop.',
  },
  {
    q: 'Can I book an appointment online?',
    a: 'Online slot booking is currently paused. Send your preferred service, date and time through the enquiry form above and the Leaf team will confirm availability with you personally on WhatsApp.',
  },
  {
    q: 'How do shop order requests work?',
    a: 'Add products to your bag and submit an order request without paying online. Our team checks stock, confirms delivery or salon pick-up on WhatsApp, and updates your live status on the Track page.',
  },
  {
    q: 'How far ahead should we enquire for bridal & groom makeovers?',
    a: 'We recommend reaching out as soon as your ceremony date is fixed, especially around Muhurtham dates. You can check Leaf-published auspicious dates on our Muhurtham calendar before enquiring.',
  },
  {
    q: 'When will Leaf Academy admissions open?',
    a: 'Leaf Academy is coming soon with beauty and grooming training. Call or WhatsApp +91 95244 63393 or +91 96596 47773, or use the general enquiry tab, and we will let you know as soon as details are announced.',
  },
]
