// ─────────────────────────────────────────────────────────────
// Leaf Professional Salon & Spa — site content
// Source of truth: ../../Content.md (copy is used verbatim where given).
// All photography is illustrative placeholder media (Unsplash) — replace
// with verified Leaf photography before launch (see Content.md §7–8).
// ─────────────────────────────────────────────────────────────

const u = (id, w = 1400) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const img = {
  blowdry: u('photo-1562322140-8baeececf3df'),
  hairWash: u('photo-1595476108010-b4d1f102b1b1'),
  luxInterior: u('photo-1633681926022-84c23e8cb2d6', 2000),
  barber: u('photo-1605497788044-5a32c7078486'),
  bridal: u('photo-1519741497674-611481863552'),
  interiorMirrors: u('photo-1600948836101-f9ffda59d250'),
  tools: u('photo-1527799820374-dcf8d9d4a388'),
  toolsHands: u('photo-1595475884562-073c30d45670'),
  team: u('photo-1559599101-f09722fb4948'),
  wash: u('photo-1634449571010-02389ed0f9b0'),
  beard: u('photo-1503951914875-452162b0f3f1'),
  manicure: u('photo-1610992015732-2449b76344bc'),
  stoneMassage: u('photo-1600334129128-685c5582fd35'),
  nails: u('photo-1607779097040-26e80aa78e66'),
  barberTools: u('photo-1621605815971-fbc98d665033'),
  colour: u('photo-1522337360788-8b13dee7a37e'),
  facial: u('photo-1570172619644-dfd03ed5d881'),
  interiorBW: u('photo-1560066984-138dadb4c035'),
  spaOil: u('photo-1544161515-4ab6ce6db874'),
  brushes: u('photo-1516975080664-ed2fc6a32937'),
  interiorChairs: u('photo-1521590832167-7bcbfaa6381f'),
}

/** Hero video slot. Drop a salon film at public/media/hero.mp4 and it plays inside the
 *  hero window (through the Spectral Tiles shader). Until then the poster image is used. */
export const heroMedia = {
  video: '/media/hero.mp4',
  poster: img.luxInterior,
}

export const brand = {
  name: 'Leaf Professional Salon & Spa',
  short: 'Leaf',
  location: 'Madurai, Tamil Nadu',
  instagram: 'https://www.instagram.com/leafparlour_/',
  instagramHandle: '@leafparlour_',
  summary: 'Beauty, wellness and professional learning — brought together in one welcoming space.',
  // Pending client confirmation (Content.md §8) — never invent these.
  phone: null,
  hours: null,
  address: null,
}

export const nav = [
  { label: 'Home', to: '/' },
  {
    label: 'Services',
    to: '/services',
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
    children: [
      { label: 'All products', to: '/shop' },
      { label: 'Your bag', to: '/cart' },
      { label: 'Track an order', to: '/track' },
      { label: 'My orders', to: '/account' },
    ],
  },
  { label: 'Gallery', to: '/gallery' },
  {
    label: 'Leaf',
    to: '/about',
    children: [
      { label: 'About Leaf', to: '/about' },
      { label: 'Leaf Academy', to: '/academy' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  { label: 'Contact', to: '/contact' },
]

export const services = [
  { number: '01', slug: 'hair-styling', title: 'Hair Styling & Haircuts', short: 'Signature cuts, finish work and styling shaped around you.', detail: 'Haircuts, layers, feather and butterfly cuts, styling and blow-drying.', image: img.blowdry, tint: '#234E42' },
  { number: '02', slug: 'hair-treatments', title: 'Hair Treatments', short: 'Care rituals for smoother, healthier-looking hair.', detail: 'Hair spa, dandruff treatments, smoothing, bonding, keratin and microkeratin.', image: img.hairWash, tint: '#0B4035' },
  { number: '03', slug: 'hair-colour', title: 'Hair Colour', short: 'Considered colour with depth, tone and a polished finish.', detail: 'Hair colouring and personalised colour consultations are available by enquiry.', image: img.colour, tint: '#69583A' },
  { number: '04', slug: 'skin-facial', title: 'Skin & Facial Care', short: 'Gentle, professional care that leaves skin refreshed.', detail: 'Facials, face care, threading and waxing services.', image: img.facial, tint: '#68766A' },
  { number: '05', slug: 'bridal-makeup', title: 'Bridal Makeup', short: 'Elegant looks for ceremonies, receptions and celebrations.', detail: 'Bridal, reception, engagement and baby shower makeup, with saree draping.', image: img.bridal, tint: '#69583A' },
  { number: '06', slug: 'groom-makeovers', title: 'Groom Makeovers', short: 'Refined grooming and styling for your important days.', detail: 'Groom makeovers and grooming designed to feel confident, polished and natural.', image: img.barber, tint: '#0B4035' },
  { number: '07', slug: 'spa-wellness', title: 'Spa & Wellness', short: 'Quiet moments of care to soften the pace of the day.', detail: 'Massage services, manicure, pedicure and relaxing salon rituals.', image: img.stoneMassage, tint: '#234E42' },
  { number: '08', slug: 'beauty-grooming', title: 'Beauty & Grooming', short: 'Everyday essentials, thoughtfully done under one roof.', detail: 'A welcoming selection of beauty and grooming services for all.', image: img.manicure, tint: '#68766A' },
]

export const transformationFilters = ['All', 'Haircuts', 'Hair Treatments', 'Hair Colour', 'Styling']
export const transformations = [
  { id: 1, title: 'Soft dimensional waves', category: 'Styling', image: img.colour },
  { id: 2, title: 'A clean layered finish', category: 'Haircuts', image: img.barber },
  { id: 3, title: 'Warm colour, quiet shine', category: 'Hair Colour', image: img.blowdry },
  { id: 4, title: 'Care that changes the texture', category: 'Hair Treatments', image: img.wash },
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
  { number: '01', title: 'Professional Beauty Care', copy: 'Thoughtful, polished services with attention to the details that matter.' },
  { number: '02', title: 'Personalised Attention', copy: 'A welcoming conversation first, so your experience feels made for you.' },
  { number: '03', title: 'Hair, Skin & Grooming Under One Roof', copy: 'A considered range of salon, spa and makeover services in one place.' },
  { number: '04', title: 'A Welcoming Salon Experience', copy: 'A calm space for everyday rituals, celebrations and fresh starts.' },
]

export const academyCourses = [
  { number: 'A1', title: 'Hair Styling', copy: 'Build your eye for shape, finish and everyday styling technique.' },
  { number: 'A2', title: 'Professional Makeup', copy: 'Explore the foundations of polished, occasion-ready makeup.' },
  { number: 'A3', title: 'Beautician Training', copy: 'Discover a broader path through beauty care and salon practice.' },
]

export const testimonials = [
  'A calm, considered place to take a breath and feel looked after.',
  'The experience should feel personal from the first conversation to the final touch.',
  'Beauty is at its best when it gives you a little more confidence to carry into the day.',
]
export const testimonialLabel = 'Demo testimonial · Replace with customer feedback'

export const galleryFilters = ['All', 'Hair', 'Makeup', 'Bridal', 'Groom', 'Skin & Spa', 'Training']
export const galleryItems = [
  { id: 1, category: 'Hair', title: 'Soft movement', image: img.colour },
  { id: 2, category: 'Hair', title: 'Salon styling', image: img.blowdry },
  { id: 3, category: 'Makeup', title: 'A polished glow', image: img.brushes },
  { id: 4, category: 'Bridal', title: 'Bridal details', image: img.bridal },
  { id: 5, category: 'Groom', title: 'Groom grooming', image: img.beard },
  { id: 6, category: 'Skin & Spa', title: 'A softer ritual', image: img.stoneMassage },
  { id: 7, category: 'Training', title: 'Practice with purpose', image: img.toolsHands },
  { id: 8, category: 'Hair', title: 'Colour study', image: img.hairWash },
  { id: 9, category: 'Skin & Spa', title: 'Skin care moment', image: img.facial },
  { id: 10, category: 'Groom', title: 'The sharp finish', image: img.barber },
  { id: 11, category: 'Skin & Spa', title: 'Hands, cared for', image: img.manicure },
  { id: 12, category: 'Training', title: 'Tools of the craft', image: img.tools },
]

export const appointmentServices = ['Hair', 'Makeup & Styling', 'Skin & Spa', 'Bridal & Groom']
export const trainingCategories = ['Hair Styling', 'Makeup', 'Skin & Beauty Care', 'Complete Beautician Training']
export const experienceLevels = ['Complete Beginner', 'Some Experience', 'Looking to Improve My Skills']

export const leafy = {
  welcome: "Hello! Welcome to Leaf Professional Salon & Spa. I'm Leafy, your little guide to all things beauty at Leaf. How can I help you today?",
  quick: ['Explore Salon Services', 'Hair Treatments', 'Bridal & Groom Makeup', 'Shop & Orders', 'Muhurtham Dates', 'Contact Leaf'],
  responses: [
    { keys: ['price', 'cost', 'rate'], reply: 'Please contact Leaf directly for the latest service prices and packages. Shop product prices are listed on each product page.' },
    { keys: ['order', 'shop', 'product', 'buy', 'cart', 'track'], reply: 'You can browse Leaf’s salon-care products in the Shop, add them to your bag and send an order request. The Leaf team confirms every order on WhatsApp — and you can follow it on the Track order page.' },
    { keys: ['muhurtham', 'auspicious', 'wedding date', 'dates'], reply: 'The Muhurtham calendar shows auspicious dates approved by Leaf. It is for reference only — appointment booking is not open online yet.' },
    { keys: ['fee', 'duration', 'course', 'training', 'academy', 'learn'], reply: 'Leaf Academy is coming soon. Hair Styling, Professional Makeup and Beautician Training are being planned — course details are subject to confirmation.' },
    { keys: ['appointment', 'book'], reply: 'Online booking is on hold for now. Send an enquiry from the Contact page and the Leaf team will get back to you on WhatsApp.' },
    { keys: ['service', 'salon'], reply: 'Leaf offers hair, skin, spa, makeup, bridal, groom and everyday grooming services. Explore the service menu or contact the Leaf team for guidance.' },
    { keys: ['hair', 'smooth', 'keratin', 'colour', 'color'], reply: 'Leaf offers haircuts, styling, colour, hair spa, smoothing, bonding, keratin treatments and microkeratin. Tell the Leaf team what you have in mind and they can guide you further.' },
    { keys: ['bridal', 'groom', 'makeup'], reply: 'Leaf offers bridal, reception, engagement and baby shower makeup, saree draping, pre-pleating and groom makeovers. You can send an enquiry for a personalised conversation.' },
    { keys: ['skin', 'facial', 'spa', 'manicure', 'pedicure'], reply: 'Skin and spa services include facials, face care, threading, waxing, manicure, pedicure and massage services.' },
    { keys: ['location', 'where', 'madurai'], reply: 'Leaf Professional Salon & Spa is located in Madurai, Tamil Nadu. Please contact Leaf directly for the confirmed address and directions.' },
    { keys: ['contact', 'whatsapp', 'phone'], reply: 'Use the enquiry form on the Contact page — it opens a ready-to-send WhatsApp message to the Leaf team.' },
  ],
  fallback: "I'm not completely sure about that yet. Please contact the Leaf team directly and they'll be happy to help you.",
}
