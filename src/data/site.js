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
  phone: null,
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
      { label: 'Leaf Academy', to: '/academy' },
    ],
  },
  { label: 'Contact', to: '/contact' },
]

export const services = [
  { slug: 'hair-styling', title: 'Hair Styling & Haircuts', short: 'Signature cuts, finish work and styling shaped around you.', detail: 'Haircuts, layers, feather and butterfly cuts, styling and blow-drying tailored to your texture and daily routine.', image: img.blowdry, tint: '#234E42' },
  { slug: 'hair-treatments', title: 'Hair Treatments', short: 'Care rituals for smoother, healthier-looking hair.', detail: 'Hair spa, dandruff treatments, smoothing, bonding, keratin and microkeratin rituals.', image: img.hairWash, tint: '#0B4035' },
  { slug: 'hair-colour', title: 'Hair Colour', short: 'Considered colour with depth, tone and a polished finish.', detail: 'Personalised colour consultations, dimensional tones and root-to-tip colour care available by enquiry.', image: img.colour, tint: '#69583A' },
  { slug: 'skin-facial', title: 'Skin & Facial Care', short: 'Gentle, professional care that leaves skin refreshed.', detail: 'Facials, targeted face care, threading and waxing services performed in a quiet private setting.', image: img.facial, tint: '#4F6358' },
  { slug: 'bridal-makeup', title: 'Bridal Makeup', short: 'Elegant looks for ceremonies, receptions and celebrations.', detail: 'Bridal, reception, engagement and baby shower makeup, paired with saree draping and pre-pleating.', image: img.bridal, tint: '#69583A' },
  { slug: 'groom-makeovers', title: 'Groom Makeovers', short: 'Refined grooming and styling for your important days.', detail: 'Groom makeovers, beard sculpting, hair styling and skin prep designed to feel polished and natural.', image: img.barber, tint: '#0B4035' },
  { slug: 'spa-wellness', title: 'Spa & Wellness', short: 'Quiet moments of care to soften the pace of the day.', detail: 'Relaxing massage services, manicure, pedicure and restorative salon rituals.', image: img.stoneMassage, tint: '#234E42' },
  { slug: 'beauty-grooming', title: 'Beauty & Grooming', short: 'Everyday essentials, thoughtfully done under one roof.', detail: 'A welcoming selection of unisex beauty and grooming services delivered with consistent care.', image: img.manicure, tint: '#4F6358' },
]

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
    a: 'Leaf Academy is preparing tracks in Hair Styling, Professional Makeup and Beautician Training. Use the general enquiry tab and we will notify you as soon as dates and details are announced.',
  },
]
