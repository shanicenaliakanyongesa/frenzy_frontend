import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import {
  getDestinations,
  getSafari,
  getSafariFilters,
  getSafaris,
  safariCategories,
  submitSafariInquiry,
  type DestinationCard,
  type SafariDetail,
  type SafariCard as Trip,
  type SafariCategory,
} from './api'
import LanguageSelector from './LanguageSelector'

const media = 'https://www.frenzyadventures.com/wp-content/uploads'
const whatsappMessage = "Hello Frenzy Adventures, I'd love to plan a Kenya safari."
const whatsapp = `https://wa.me/254702317885?text=${encodeURIComponent(whatsappMessage)}`

function whatsappFor(message: string) {
  return `https://wa.me/254702317885?text=${encodeURIComponent(message)}`
}

const heroSlides = [
  {
    eyebrow: 'Your Kenya, your kind of wild',
    titleLineOne: 'Out here,',
    titleLineTwo: 'life feels',
    titleEmphasis: 'larger.',
    description: 'The first light over the Mara. Elephants on the horizon. A journey shaped around you, by people who call Kenya home.',
    location: 'Maasai Mara, Kenya',
    coordinates: '01° 29′ S',
    image: `${media}/2025/12/masaai-mara.jpg`,
    imageAlt: 'Elephants and open savannah in the Maasai Mara',
  },
  {
    eyebrow: 'A different view of the Mara',
    titleLineOne: 'A sunrise',
    titleLineTwo: 'Above',
    titleEmphasis: 'it all.',
    description: 'Lift off over the Maasai Mara at first light, then spend the day discovering its wildlife on the ground.',
    location: 'Maasai Mara, Kenya',
    coordinates: '01° 29′ S',
    image: `${media}/2025/11/mara-morning-baloon-and-elephants-650x450.webp`,
    imageAlt: 'A hot-air balloon above elephants in the Maasai Mara at sunrise',
  },
  {
    eyebrow: 'The red earth calls',
    titleLineOne: 'Tsavo’s',
    titleLineTwo: 'wild',
    titleEmphasis: 'heart.',
    description: 'Follow the tracks through Tsavo’s red earth and discover the wildlife drawn to Ngutuni’s waterholes.',
    location: 'Tsavo National Park, Kenya',
    coordinates: '02° 47′ S',
    image: `${media}/2025/11/Tsavo-National-Park.jpg`,
    imageAlt: 'The wide, open savannah of Tsavo National Park',
  },
  {
    eyebrow: 'Wildlife, up close',
    titleLineOne: 'Closer to',
    titleLineTwo: 'the',
    titleEmphasis: 'wild.',
    description: 'Share the quiet moments and thrilling encounters that stay with you long after the safari ends.',
    location: 'Maasai Mara, Kenya',
    coordinates: '01° 29′ S',
    image: `${media}/2025/11/lions-sleeping-near-elephant-650x450.webp`,
    imageAlt: 'Lions resting near an elephant in the Maasai Mara',
  },
]

type GalleryCategory = 'Wildlife' | 'Landscapes' | 'Safari life'

const galleryItems: Array<{ src: string; alt: string; category: GalleryCategory }> = [
  { src: `${media}/2026/06/bravo-guests-2-scaled.webp`, alt: 'Frenzy Adventures guests on safari', category: 'Safari life' },
  { src: `${media}/2026/06/bravo-duty-calls-scaled.webp`, alt: 'Safari guide preparing for a day in the wild', category: 'Safari life' },
  { src: `${media}/2026/06/bravo-guests1-scaled.webp`, alt: 'Guests enjoying a Kenya safari', category: 'Safari life' },
  { src: `${media}/2025/12/Elephants-min-scaled.webp`, alt: 'Elephants in Kenya', category: 'Wildlife' },
  { src: `${media}/2025/12/gazzel.jpg`, alt: 'Gazelle on the savannah', category: 'Wildlife' },
  { src: `${media}/2025/12/zebra.jpg`, alt: 'Zebra in Kenya', category: 'Wildlife' },
  { src: `${media}/2025/12/lion.jpg`, alt: 'Lion resting in the wild', category: 'Wildlife' },
  { src: `${media}/2025/12/zebras.jpg`, alt: 'Zebra herd in the open plains', category: 'Wildlife' },
  { src: `${media}/2025/12/elephanr-kenya.jpg`, alt: 'Elephant in Kenya', category: 'Wildlife' },
  { src: `${media}/2025/12/giraffe-kenya.jpg`, alt: 'Giraffe in Kenya', category: 'Wildlife' },
  { src: `${media}/2025/12/lioness.jpg`, alt: 'Lioness in Kenya', category: 'Wildlife' },
  { src: `${media}/2025/12/buffallo.jpg`, alt: 'Buffalo in the savannah', category: 'Wildlife' },
  { src: `${media}/2025/12/gazzelle-kenya.jpg`, alt: 'Gazelle in Kenya', category: 'Wildlife' },
  { src: `${media}/2025/12/leopard.jpg`, alt: 'Leopard spotted in Kenya', category: 'Wildlife' },
  { src: `${media}/2025/12/cheeter.jpg`, alt: 'Cheetah in the Kenyan wilderness', category: 'Wildlife' },
  { src: `${media}/2025/12/amboseli-elephant.jpg`, alt: 'Elephant with Mount Kenya scenery', category: 'Landscapes' },
  { src: `${media}/2025/12/national-park.jpg`, alt: 'Kenya national park landscape', category: 'Landscapes' },
  { src: `${media}/2025/12/kenya-elephant.jpg`, alt: 'Elephant moving through Kenya', category: 'Wildlife' },
  { src: `${media}/2025/12/sunrise.jpg`, alt: 'Sunrise over the Kenyan savannah', category: 'Landscapes' },
  { src: `${media}/2025/12/pick-ups.jpg`, alt: 'Safari vehicle ready for a journey', category: 'Safari life' },
  { src: `${media}/2025/12/zebra-sunrise.jpg`, alt: 'Zebras in the early morning light', category: 'Wildlife' },
  { src: `${media}/2025/12/sunrise-2.jpg`, alt: 'Golden sunrise across Kenya', category: 'Landscapes' },
  { src: `${media}/2025/12/masaai-mara.jpg`, alt: 'Open plains of the Maasai Mara', category: 'Landscapes' },
  { src: `${media}/2025/12/girraffe.jpg`, alt: 'Giraffe standing in the savannah', category: 'Wildlife' },
  { src: `${media}/2025/12/lephant-on-mud.jpg`, alt: 'Elephant walking through mud', category: 'Wildlife' },
  { src: `${media}/2025/12/lioness-cub.jpg`, alt: 'Lioness with her cub', category: 'Wildlife' },
  { src: `${media}/2025/12/guests-on-safari-van.jpg`, alt: 'Guests travelling in a safari vehicle', category: 'Safari life' },
  { src: `${media}/2025/12/frenzy-driver-at-mara-receiving-guests-1.jpg`, alt: 'Frenzy Adventures team welcoming guests', category: 'Safari life' },
  { src: `${media}/2025/12/bufalloes-grazing-in-mara.jpg`, alt: 'Buffalo grazing in the Maasai Mara', category: 'Wildlife' },
  { src: `${media}/2025/12/shimba-hills-view-point-1.jpg`, alt: 'View from Shimba Hills', category: 'Landscapes' },
]

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function safariLinkAttributes(url: string) {
  return /^https?:\/\//i.test(url) ? { target: '_blank' as const, rel: 'noreferrer' } : {}
}

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={diagonal ? 'arrow-icon arrow-diagonal' : 'arrow-icon'}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

type SocialPlatform = 'facebook' | 'x' | 'instagram' | 'tripadvisor' | 'youtube'

const announcementSocialLinks: Array<{ label: string; href: string; platform: SocialPlatform }> = [
  { label: 'Facebook', href: 'https://www.facebook.com/', platform: 'facebook' },
  { label: 'X', href: 'https://x.com/', platform: 'x' },
  { label: 'Instagram', href: 'https://www.instagram.com/', platform: 'instagram' },
  { label: 'Tripadvisor', href: 'https://www.tripadvisor.com/', platform: 'tripadvisor' },
  { label: 'YouTube', href: 'https://www.youtube.com/', platform: 'youtube' },
]

function SocialIcon({ platform }: { platform: SocialPlatform | 'whatsapp' }) {
  const commonProps = {
    'aria-hidden': true as const,
    viewBox: '0 0 24 24',
    fill: 'currentColor',
  }

  switch (platform) {
    case 'facebook':
      return <svg {...commonProps}><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.093 10.125 24v-8.437H7.078v-3.49h3.047V9.412c0-3.022 1.792-4.69 4.533-4.69 1.312 0 2.686.236 2.686.236v2.953h-1.513c-1.49 0-1.956.93-1.956 1.885v2.276h3.328l-.532 3.49h-2.796V24C19.612 23.093 24 18.1 24 12.073Z" /></svg>
    case 'x':
      return <svg {...commonProps}><path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.4L5.57 22H2.44l7.25-8.29L1.8 2h6.4l4.43 6.77L18.9 2Zm-1.1 17.9h1.73L7.28 4H5.42L17.8 19.9Z" /></svg>
    case 'instagram':
      return <svg {...commonProps}><path d="M7.1 2h9.8A5.1 5.1 0 0 1 22 7.1v9.8a5.1 5.1 0 0 1-5.1 5.1H7.1A5.1 5.1 0 0 1 2 16.9V7.1A5.1 5.1 0 0 1 7.1 2Zm0 2A3.1 3.1 0 0 0 4 7.1v9.8A3.1 3.1 0 0 0 7.1 20h9.8a3.1 3.1 0 0 0 3.1-3.1V7.1A3.1 3.1 0 0 0 16.9 4H7.1Zm10.4 1.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" /></svg>
    case 'tripadvisor':
      return <svg {...commonProps}><path d="M12 5.2c-2.6-1.8-6.1-2.2-9.4-1.4l-1.8.5 1.3 1.5c1 1.1 1.4 2.2 1.3 3.4-.1 1.1.1 2.2.6 3.2a5.3 5.3 0 0 0 9.5.2 5.3 5.3 0 0 0 9.5-.2c.5-1 .7-2.1.6-3.2-.1-1.2.3-2.3 1.3-3.4l1.3-1.5-1.8-.5c-3.3-.8-6.8-.4-9.4 1.4H12Zm-4.7 8.9a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Zm9.4 0a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6ZM7.3 10a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 7.3 10Zm9.4 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z" /></svg>
    case 'youtube':
      return <svg {...commonProps}><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" /></svg>
    case 'whatsapp':
      return <svg {...commonProps}><path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.9a8.2 8.2 0 1 1 16-3.4ZM8.2 7.8c.2-.4.4-.4.7-.4h.4c.2 0 .4.1.5.4l.7 1.6c.1.3.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7.5.9 1.3 1.7 2.2 2.2.3.2.5.2.7 0l.6-.7c.2-.2.4-.3.7-.2l1.5.7c.3.1.4.3.4.5 0 .3-.2 1.2-.8 1.6-.6.5-1.3.7-2 .5-1.2-.3-2.7-1-4-2.3-1.1-1.1-2-2.5-2.3-3.5-.3-.8 0-1.6.4-2.1Z" /></svg>
  }
}

const reviewSources = [
  {
    name: 'Tripadvisor',
    href: 'https://www.tripadvisor.com/Attraction_Review-g294210-d19109751-Reviews-FRENZY_ADVENTURES_LIMITED-Mombasa_Coast_Province.html',
    reviewCount: 'No reviews listed',
    summary: 'No public reviews or rating are currently listed for Frenzy Adventures Limited.',
    platform: 'tripadvisor',
  },
  {
    name: 'Trustpilot',
    href: 'https://www.trustpilot.com/review/frenzyadventures.com',
    rating: '4.5',
    stars: '★★★★½',
    reviewCount: '7 reviews',
    summary: 'Customers mention memorable wildlife sightings and praise their driver’s experience.',
    platform: 'trustpilot',
  },
  {
    name: 'SafariBookings',
    href: 'https://www.safaribookings.com/reviews/p5085',
    rating: '5.0',
    stars: '★★★★★',
    reviewCount: '1 review',
    summary: 'The reviewer highlights timely communication, a knowledgeable guide, and a memorable family safari.',
    platform: 'safaribookings',
  },
]

function ReviewHighlights() {
  const cardsRef = useRef<HTMLDivElement>(null)

  function scrollCards(direction: number) {
    const cards = cardsRef.current
    if (cards) cards.scrollBy({ left: direction * cards.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section className="review-highlights" aria-labelledby="review-highlights-title">
      <div className="page-width">
        <div className="review-highlights-heading">
          <div>
            <p className="review-highlights-eyebrow">From the people who travelled with us</p>
            <h2 id="review-highlights-title">Guest reviews &amp; contact</h2>
          </div>
          <div className="review-scroll-controls" aria-label="Review card controls">
            <button type="button" aria-label="Scroll reviews left" onClick={() => scrollCards(-1)}>‹</button>
            <button type="button" aria-label="Scroll reviews right" onClick={() => scrollCards(1)}>›</button>
          </div>
        </div>
        <div className="review-cards" ref={cardsRef} tabIndex={0} aria-label="Scrollable review summaries and contact information">
          {reviewSources.map((source) => (
            <article className={`review-card review-card-${source.platform}`} key={source.name}>
              <div className="review-card-brand">
                {source.platform === 'tripadvisor' && (
                  <img
                    src="https://static.tacdn.com/img2/brand_refresh/Tripadvisor_lockup_horizontal_secondary_registered.svg"
                    alt="Tripadvisor"
                  />
                )}
                {source.platform === 'trustpilot' && (
                  <img src={`${media}/2025/11/trustpilot.png`} alt="Trustpilot" />
                )}
                {source.platform === 'safaribookings' && (
                  <strong className="review-safaribookings-logo">Safari<span>Bookings</span></strong>
                )}
              </div>
              <p className="review-card-score">
                {source.rating ? (
                  <>
                    <strong>{source.rating}</strong><span> / 5 · {source.reviewCount}</span>
                  </>
                ) : (
                  <strong>{source.reviewCount}</strong>
                )}
              </p>
              {source.stars && <p className="review-card-stars" aria-label={`${source.rating} out of 5 stars`}>{source.stars}</p>}
              <p className="review-card-summary">{source.summary}</p>
              <a href={source.href} target="_blank" rel="noreferrer">
                Read reviews <ArrowIcon diagonal />
              </a>
            </article>
          ))}
          <article className="review-card review-contact-card">
            <img
              className="review-contact-logo"
              src="https://www.frenzyadventures.com/wp-content/uploads/2025/11/frenzy-brand-logo.jpg"
              alt="Frenzy Adventures"
            />
            <h3>Contact information</h3>
            <address>NSSF Building, 8th Floor, Room 24, Mombasa, Kenya · P.O. Box 80994 (80100)</address>
            <a href="mailto:bookings@frenzyadventures.com">bookings@frenzyadventures.com</a>
            <a href="tel:+254702317885">+254 702 317 885</a>
          </article>
        </div>
        <p className="review-source-note">Ratings and summaries are from public listings. Visit each source for the latest reviews.</p>
      </div>
    </section>
  )
}

function AnnouncementBar() {
  return (
    <>
      <div className="announcement">
        <div className="announcement-copy">
          <span className="announcement-dot" />
          <span>Locally rooted. Wildly unforgettable.</span>
          <a href="/#about">Meet your Kenya safari team <ArrowIcon /></a>
        </div>
        <nav className="announcement-socials" aria-label="Social media">
          {announcementSocialLinks.map((social) => (
            <a key={social.label} href={social.href} aria-label={social.label} title={social.label} target="_blank" rel="noreferrer">
              <SocialIcon platform={social.platform} />
            </a>
          ))}
          <a className="announcement-whatsapp" href={whatsapp} aria-label="WhatsApp +254 702 317 885" title="WhatsApp +254 702 317 885" target="_blank" rel="noreferrer">
            <SocialIcon platform="whatsapp" />
            <span>+254 702 317 885</span>
          </a>
        </nav>
      </div>
    </>
  )
}

function Brand({ light = false, homeHref = '#home' }: { light?: boolean; homeHref?: string }) {
  return (
    <a className={`brand${light ? ' brand-light' : ''}`} href={homeHref} aria-label="Frenzy Adventures home">
      <img
        className="brand-image"
        src="https://www.frenzyadventures.com/wp-content/uploads/2025/11/frenzy-brand-logo.jpg"
        alt=""
        width="225"
        height="133"
      />
    </a>
  )
}

const footerDestinations = [
  { label: 'Lake Nakuru National Park', href: 'https://www.frenzyadventures.com/destination/lake-nakuru-national-park/' },
  { label: 'Ol Pejeta Conservancy', href: 'https://www.frenzyadventures.com/destination/ol-pejeta-conservancy/' },
  { label: 'Nairobi National Park', href: 'https://www.frenzyadventures.com/destination/nairobi-national-park/' },
  { label: 'Samburu National Park', href: 'https://www.frenzyadventures.com/destination/samburu-national-park/' },
  { label: 'Tsavo East National Park', href: 'https://www.frenzyadventures.com/destination/tsavo-national-park/' },
  { label: 'Amboseli National Park', href: 'https://www.frenzyadventures.com/destination/amboseli-national-park/' },
  { label: 'Maasai Mara National Reserve', href: 'https://www.frenzyadventures.com/destination/maasai-mara/' },
]

const footerSocialLinks = [
  { label: 'Facebook', shortLabel: 'f', href: 'https://www.facebook.com/' },
  { label: 'X', shortLabel: 'x', href: 'https://twitter.com/' },
  { label: 'LinkedIn', shortLabel: 'in', href: 'https://www.linkedin.com/' },
  { label: 'Instagram', shortLabel: 'ig', href: 'https://www.instagram.com/' },
]

function Footer({
  backHref,
  backLabel = 'Back to the beginning ↑',
}: {
  backHref: string
  backLabel?: string
}) {
  return (
    <footer className="site-footer">
      <div className="footer-main page-width">
        <div className="footer-brand">
          <Brand light homeHref="/" />
          <p>Kenya, experienced personally.<br />Journeys made with heart.</p>
          <p className="footer-description">Locally rooted tours, stays, and East African excursions.</p>
          <a className="footer-book-link" href="/safaris">Book a tour <ArrowIcon /></a>
        </div>
        <nav className="footer-column" aria-label="Quick links">
          <p className="footer-label">Quick links</p>
          <a href="/about">About us</a>
          <a href="/#destinations">Destinations</a>
          <a href="/safaris">Tour packages</a>
          <a href="/gallery">Gallery</a>
          <a href="/#contact">Contact us</a>
        </nav>
        <div className="footer-column footer-contact">
          <p className="footer-label">Contact</p>
          <a href="tel:+254702317885">+254 702 317 885</a>
          <a href="mailto:bookings@frenzyadventures.com">bookings@frenzyadventures.com</a>
          <a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp us</a>
          <address>NSSF Building, 8th Floor, Room 24, Mombasa, Coast Province, Kenya · P.O. Box 80994 (80100)</address>
        </div>
        <nav className="footer-column footer-destinations" aria-label="Top destinations">
          <p className="footer-label">Top destinations</p>
          <div className="footer-destination-grid">
            {footerDestinations.map((destination) => (
              <a key={destination.label} href={destination.href} target="_blank" rel="noreferrer">
                {destination.label}
              </a>
            ))}
          </div>
        </nav>
      </div>
      <div className="footer-bottom page-width">
        <span className="footer-copyright">
          © {new Date().getFullYear()} Frenzy Adventures. All rights reserved.
        </span>
        <div className="footer-meta">
          <nav className="footer-socials" aria-label="Social media">
            {footerSocialLinks.map((social) => (
              <a key={social.label} href={social.href} aria-label={social.label} target="_blank" rel="noreferrer">
                {social.shortLabel}
              </a>
            ))}
          </nav>
          <div className="footer-legal" aria-label="Legal information">
            <span>Privacy policy</span>
            <span>Terms &amp; conditions</span>
          </div>
        </div>
        <a className="footer-back-link" href={backHref}>{backLabel}</a>
      </div>
    </footer>
  )
}

const emptyInquiryPreferences = {
  park: '',
  animals: '',
  accommodation: '',
  vehicle: '',
  budget: '',
  passengers: '',
  days: '',
}

function InquiryButton({ onOpen }: { onOpen?: () => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const [preferences, setPreferences] = useState(emptyInquiryPreferences)
  const [contact, setContact] = useState({ name: '', email: '', phone: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'warning' | 'error'; message: string } | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  function updatePreference(field: keyof typeof preferences, value: string) {
    setPreferences((current) => ({ ...current, [field]: value }))
  }

  function updateContact(field: keyof typeof contact, value: string) {
    setContact((current) => ({ ...current, [field]: value }))
  }

  const inquiryMessage = [
    "Hello Frenzy Adventures, I'd like to plan a safari.",
    `Parks: ${preferences.park || 'Not sure yet'}`,
    `Animals: ${preferences.animals || 'No preference'}`,
    `Accommodation: ${preferences.accommodation || 'No preference'}`,
    `Safari vehicle: ${preferences.vehicle || 'No preference'}`,
    `Budget: ${preferences.budget ? `${preferences.budget} USD` : 'Not specified'}`,
    `Travelers: ${preferences.passengers || 'Not specified'}`,
    `Duration: ${preferences.days || 'Not specified'}`,
  ].join('\n')

  async function handleInquirySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!contact.email.trim() && !contact.phone.trim()) {
      setFeedback({ type: 'error', message: 'Please provide an email address or phone number so our team can reach you.' })
      return
    }

    setIsSubmitting(true)
    setFeedback(null)
    try {
      const response = await submitSafariInquiry({
        name: contact.name.trim(),
        email: contact.email.trim() || undefined,
        phone: contact.phone.trim() || undefined,
        adults: Number(preferences.passengers) || 1,
        children: 0,
        message: inquiryMessage,
        consentToContact: true,
      })
      setContact({ name: '', email: '', phone: '' })
      setPreferences({ ...emptyInquiryPreferences })
      setFeedback(response.data.notificationSent
        ? { type: 'success', message: 'Your inquiry has been saved and emailed to our team. We will be in touch soon.' }
        : { type: 'warning', message: 'Your inquiry has been saved, but the notification email could not be sent. Please contact us directly if you need a quick response.' })
    } catch (error: unknown) {
      setFeedback({ type: 'error', message: getErrorMessage(error) })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <button
        className="nav-cta"
        type="button"
        onClick={() => {
          onOpen?.()
          setIsOpen(true)
        }}
      >
        Inquire <ArrowIcon />
      </button>
      {createPortal(
        <dialog
          className="inquiry-dialog"
          ref={dialogRef}
          aria-labelledby="inquiry-title"
          onClose={() => setIsOpen(false)}
          onClick={(event) => {
            if (event.target === dialogRef.current) dialogRef.current?.close()
          }}
        >
          <button
            className="inquiry-close"
            type="button"
            aria-label="Close inquiry form"
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
          <header className="inquiry-heading">
            <h2 id="inquiry-title">Get The Best Deal For The Best Travel Experience</h2>
            <p>Make your inquiry and start your travel with Frenzy!</p>
          </header>
          <form className="inquiry-form" onSubmit={handleInquirySubmit}>
            <div className="inquiry-fields">
              <div className="inquiry-field">
                <label htmlFor="inquiry-name">Your name *</label>
                <input
                  id="inquiry-name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  value={contact.name}
                  onChange={(event) => updateContact('name', event.currentTarget.value)}
                />
              </div>
              <div className="inquiry-field">
                <label htmlFor="inquiry-email">Email address</label>
                <input
                  id="inquiry-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={contact.email}
                  onChange={(event) => updateContact('email', event.currentTarget.value)}
                />
              </div>
              <div className="inquiry-field">
                <label htmlFor="inquiry-phone">Phone number</label>
                <input
                  id="inquiry-phone"
                  type="tel"
                  autoComplete="tel"
                  minLength={7}
                  maxLength={32}
                  value={contact.phone}
                  onChange={(event) => updateContact('phone', event.currentTarget.value)}
                />
              </div>
              <div className="inquiry-field">
                <label htmlFor="inquiry-park">Which parks would you like to visit in Kenya?</label>
                <select
                  id="inquiry-park"
                  value={preferences.park}
                  onChange={(event) => updatePreference('park', event.currentTarget.value)}
                >
                  <option value="">Select a park</option>
                  {footerDestinations.map((destination) => (
                    <option key={destination.label} value={destination.label}>{destination.label}</option>
                  ))}
                  <option value="Not sure yet">Not sure yet</option>
                </select>
              </div>
              <div className="inquiry-field">
                <label htmlFor="inquiry-animals">Which animals would you like to see?</label>
                <input
                  id="inquiry-animals"
                  type="text"
                  list="inquiry-animal-options"
                  placeholder="Enter animals or interests"
                  maxLength={200}
                  value={preferences.animals}
                  onChange={(event) => updatePreference('animals', event.currentTarget.value)}
                />
                <datalist id="inquiry-animal-options">
                  <option value="The Big Five" />
                  <option value="Elephants" />
                  <option value="Lions" />
                  <option value="Giraffes" />
                  <option value="Zebras" />
                  <option value="Cheetahs" />
                </datalist>
              </div>
              <div className="inquiry-field">
                <label htmlFor="inquiry-accommodation">What type of accommodation would you like?</label>
                <select
                  id="inquiry-accommodation"
                  value={preferences.accommodation}
                  onChange={(event) => updatePreference('accommodation', event.currentTarget.value)}
                >
                  <option value="">Choose accommodation</option>
                  <option>Budget camping</option>
                  <option>Mid-range lodge or camp</option>
                  <option>Luxury lodge or camp</option>
                  <option>Beach stay</option>
                  <option>No preference</option>
                </select>
              </div>
              <div className="inquiry-field">
                <label htmlFor="inquiry-vehicle">What type of safari vehicle would you prefer?</label>
                <select
                  id="inquiry-vehicle"
                  value={preferences.vehicle}
                  onChange={(event) => updatePreference('vehicle', event.currentTarget.value)}
                >
                  <option value="">Choose a vehicle</option>
                  <option>4x4 Land Cruiser</option>
                  <option>Safari minivan</option>
                  <option>Private safari vehicle</option>
                  <option>No preference</option>
                </select>
              </div>
              <div className="inquiry-field">
                <label htmlFor="inquiry-budget">What is your budget?</label>
                <input
                  id="inquiry-budget"
                  type="number"
                  min="0"
                  step="100"
                  placeholder="Enter budget (USD)"
                  value={preferences.budget}
                  onChange={(event) => updatePreference('budget', event.currentTarget.value)}
                />
              </div>
              <div className="inquiry-field">
                <label htmlFor="inquiry-passengers">How many travelers?</label>
                <select
                  id="inquiry-passengers"
                  value={preferences.passengers}
                  onChange={(event) => updatePreference('passengers', event.currentTarget.value)}
                >
                  <option value="">Select</option>
                  {Array.from({ length: 20 }, (_, index) => index + 1).map((count) => (
                    <option key={count} value={count}>{count}</option>
                  ))}
                </select>
              </div>
              <div className="inquiry-field">
                <label htmlFor="inquiry-days">How many days?</label>
                <select
                  id="inquiry-days"
                  value={preferences.days}
                  onChange={(event) => updatePreference('days', event.currentTarget.value)}
                >
                  <option value="">Select</option>
                  <option>1–2 days</option>
                  <option>3–5 days</option>
                  <option>6–8 days</option>
                  <option>9–12 days</option>
                  <option>13+ days</option>
                </select>
              </div>
            </div>
            <label className="inquiry-consent">
              <input type="checkbox" required />
              <span>I agree to be contacted about this safari inquiry. *</span>
            </label>
            {feedback && (
              <p className={`inquiry-feedback inquiry-feedback-${feedback.type}`} role="status">
                {feedback.message}
              </p>
            )}
            <button className="inquiry-submit" type="submit" disabled={isSubmitting || feedback?.type === 'success' || feedback?.type === 'warning'}>
              {isSubmitting ? 'Sending…' : feedback?.type === 'success' || feedback?.type === 'warning' ? 'Inquiry received' : 'Inquire Now'}
            </button>
          </form>
        </dialog>,
        document.body,
      )}
    </>
  )
}

const safariCategoryLinks: Array<{ label: string; category: SafariCategory }> = [
  { label: 'Road safaris', category: 'Road safari' },
  { label: 'Air safari', category: 'Air safari' },
  { label: 'Safari & beach', category: 'Safari & beach' },
  { label: 'Beach stays', category: 'Beach stay' },
]

const safariDurationOptions = [
  { value: '1-3', label: '1–3 days', min: 1, max: 3 },
  { value: '4-7', label: '4–7 days', min: 4, max: 7 },
  { value: '8+', label: '8+ days', min: 8, max: undefined },
] as const

function safariFilterHref(filters: { category?: SafariCategory } = {}) {
  const params = new URLSearchParams()
  if (filters.category) params.set('category', filters.category)
  return params.size ? `/safaris?${params.toString()}` : '/safaris'
}

function getSafariFilterFromQuery<T extends string>(key: string, options: readonly T[]) {
  const value = new URLSearchParams(window.location.search).get(key)
  return options.find((option) => option === value) ?? null
}

function SafariNavigationMenu({ menuOpen, onNavigate }: { menuOpen: boolean; onNavigate: () => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen) setIsOpen(false)
  }, [menuOpen])

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !dropdownRef.current?.contains(event.target)) setIsOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [])

  function closeMenu() {
    setIsOpen(false)
    onNavigate()
  }

  return (
    <div
      className={`nav-dropdown${isOpen ? ' is-open' : ''}`}
      ref={dropdownRef}
      onBlur={(event) => {
        const nextTarget = event.relatedTarget
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setIsOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setIsOpen(false)
          triggerRef.current?.focus()
        }
      }}
    >
      <button
        className="nav-dropdown-trigger"
        type="button"
        aria-expanded={isOpen}
        aria-controls="safari-filter-menu"
        onClick={() => setIsOpen((open) => !open)}
        ref={triggerRef}
      >
        Safari Experiences
        <svg className="nav-chevron" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="m2.5 4.5 3.5 3 3.5-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="nav-dropdown-menu" id="safari-filter-menu">
        <div className="nav-dropdown-intro">
          <div>
            <span>Plan your trip</span>
            <strong>Find your kind of wild.</strong>
          </div>
          <a href={safariFilterHref()} onClick={closeMenu}>View all safaris <ArrowIcon /></a>
        </div>
        <div className="nav-dropdown-grid">
          <div className="nav-dropdown-group">
            <p>By experience</p>
            {safariCategoryLinks.map((filter) => (
              <a key={filter.category} href={safariFilterHref({ category: filter.category })} onClick={closeMenu}>
                {filter.label}<ArrowIcon />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function AboutSection() {
  return (
    <section className="about-section" id="about">
      <div className="about-content">
        <p className="eyebrow"><span className="eyebrow-line" /> About Frenzy Adventures</p>
        <h2>What we do</h2>
        <p className="about-copy">We provide a complete range of ready-made and tailor-made solutions to all travel market segments including individual travel, business travel, and family holidays.</p>
        <p className="about-copy">The team comprises highly skilled and dynamic staff with vast experience in tourism, for both domestic and international tourists, we understand the business from the ground up, and that guarantees quality service at all levels during the guest&apos;s cycle. We specialize in a la carte safaris and beach packages.</p>
        <div className="about-principles">
          <article className="about-principle">
            <h3>Vision</h3>
            <p>To become the leading tour company in East Africa, recognised for outstanding service delivery, quality, value, and memorable experiences.</p>
          </article>
          <article className="about-principle">
            <h3>Mission</h3>
            <p>To serve every client with a passion that creates lifelong memories through professional, personalised travel services at competitive prices and with outstanding value.</p>
          </article>
          <article className="about-principle">
            <h3>Customer Oriented</h3>
            <p>We are dedicated to delivering personalised, safe, and unforgettable experiences. Customer satisfaction is our priority, and we strive to exceed expectations with friendly, professional service. Your adventure is our passion.</p>
          </article>
          <article className="about-principle">
            <h3>Core Values</h3>
            <p>Integrity <span aria-hidden="true">•</span> Personalisation <span aria-hidden="true">•</span> Quality <span aria-hidden="true">•</span> Value for money <span aria-hidden="true">•</span> Sustainable tourism</p>
          </article>
        </div>
        <div className="about-signoff">
          <span className="signoff-mark">✳</span>
          <span><strong>Explore. Experience. Remember.</strong><small>That’s the Frenzy way.</small></span>
        </div>
        <a className="text-link about-link" href="/safaris">Explore our safari packages <ArrowIcon /></a>
      </div>
      <div className="about-visual">
        <div className="about-image-wrap">
          <img src={`${media}/2025/12/girraffe.jpg`} alt="A giraffe standing tall in Kenya's open savannah" loading="lazy" />
          <div className="about-image-note"><span>01</span> Explore Kenya with us</div>
        </div>
        <div className="about-image-secondary">
          <img src={`${media}/2025/12/masaai-mara.jpg`} alt="Wildlife and open plains in the Maasai Mara" loading="lazy" />
        </div>
        <div className="about-stat-card">
          <strong>2.5K+</strong>
          <span>Successful tours</span>
        </div>
      </div>
    </section>
  )
}

function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [destination, setDestination] = useState('Any destination')
  const [style, setStyle] = useState<SafariCategory | 'All experiences'>('All experiences')
  const [duration, setDuration] = useState('')
  const [searched, setSearched] = useState(false)
  const [trips, setTrips] = useState<Trip[]>([])
  const [destinations, setDestinations] = useState<DestinationCard[]>([])
  const [safariDestinations, setSafariDestinations] = useState<string[]>([])
  const [totalTrips, setTotalTrips] = useState(0)
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [heroSlideState, setHeroSlideState] = useState<{ active: number; previous: number | null }>({ active: 0, previous: null })
  const [heroAutoPlay, setHeroAutoPlay] = useState(true)
  const [heroHovered, setHeroHovered] = useState(false)
  const [heroFocused, setHeroFocused] = useState(false)
  const [heroPageVisible, setHeroPageVisible] = useState(true)
  const requestVersion = useRef(0)
  const activeHeroSlide = heroSlideState.active
  const previousHeroSlide = heroSlideState.previous
  const activeSlide = heroSlides[activeHeroSlide]

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotionPreference = () => {
      if (motionPreference.matches) setHeroAutoPlay(false)
    }

    updateMotionPreference()
    motionPreference.addEventListener('change', updateMotionPreference)
    return () => motionPreference.removeEventListener('change', updateMotionPreference)
  }, [])

  useEffect(() => {
    const updatePageVisibility = () => setHeroPageVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', updatePageVisibility)
    updatePageVisibility()
    return () => document.removeEventListener('visibilitychange', updatePageVisibility)
  }, [])

  useEffect(() => {
    if (!heroAutoPlay || heroHovered || heroFocused || !heroPageVisible) return

    const timer = window.setTimeout(() => {
      setHeroSlideState((current) => ({
        active: (current.active + 1) % heroSlides.length,
        previous: current.active,
      }))
    }, 7000)

    return () => window.clearTimeout(timer)
  }, [activeHeroSlide, heroAutoPlay, heroHovered, heroFocused, heroPageVisible])

  useEffect(() => {
    if (previousHeroSlide === null) return

    const timer = window.setTimeout(() => {
      setHeroSlideState((current) => (
        current.previous === previousHeroSlide ? { ...current, previous: null } : current
      ))
    }, 950)

    return () => window.clearTimeout(timer)
  }, [previousHeroSlide])

  useEffect(() => {
    const nextSlide = heroSlides[(activeHeroSlide + 1) % heroSlides.length]
    const image = new Image()
    image.src = nextSlide.image
  }, [activeHeroSlide])

  useEffect(() => {
    const controller = new AbortController()
    const requestId = ++requestVersion.current

    Promise.all([
      getSafaris({ limit: 6 }, controller.signal),
      getDestinations(controller.signal),
      getSafariFilters(controller.signal),
    ])
      .then(([safaris, places, filters]) => {
        setDestinations(places)
        setSafariDestinations(filters.data.destinations)
        if (requestId === requestVersion.current) {
          setTrips(safaris.items)
          setTotalTrips(safaris.total)
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted && requestId === requestVersion.current) setApiError(getErrorMessage(error))
      })
      .finally(() => {
        if (!controller.signal.aborted && requestId === requestVersion.current) setLoading(false)
      })

    return () => controller.abort()
  }, [retryCount])

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSearched(true)
    setLoading(true)
    setApiError('')
    const requestId = ++requestVersion.current

    try {
      const durationFilter = safariDurationOptions.find((option) => option.value === duration)
      const safaris = await getSafaris({
        ...(query.trim() ? { q: query.trim() } : {}),
        ...(destination === 'Any destination' ? {} : { destination }),
        ...(style === 'All experiences' ? {} : { category: style }),
        ...(durationFilter ? {
          durationMin: durationFilter.min,
          ...(durationFilter.max ? { durationMax: durationFilter.max } : {}),
        } : {}),
        limit: 6,
      })
      if (requestId === requestVersion.current) {
        setTrips(safaris.items)
        setTotalTrips(safaris.total)
      }
    } catch (error) {
      if (requestId === requestVersion.current) {
        setTrips([])
        setTotalTrips(0)
        setApiError(getErrorMessage(error))
      }
    } finally {
      if (requestId === requestVersion.current) setLoading(false)
    }

    document.getElementById('trips')?.scrollIntoView({ behavior: 'smooth' })
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  function changeHeroSlide(direction: number) {
    setHeroSlideState((current) => ({
      active: (current.active + direction + heroSlides.length) % heroSlides.length,
      previous: current.active,
    }))
  }

  return (
    <>
      <AnnouncementBar />

      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
          </button>
          <nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">
            <SafariNavigationMenu menuOpen={menuOpen} onNavigate={closeMenu} />
            <a href="#destinations" onClick={closeMenu}>Parks</a>
            <a href="/about" onClick={closeMenu}>About Us</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
            <a href="/gallery" onClick={closeMenu}>Gallery</a>
            <LanguageSelector />
            <InquiryButton onOpen={closeMenu} />
          </nav>
        </div>
      </header>

      <main>
        <section
          className="hero"
          id="home"
          aria-roledescription="carousel"
          aria-label="Featured Kenya safari experiences"
          onMouseEnter={() => setHeroHovered(true)}
          onMouseLeave={() => setHeroHovered(false)}
          onFocusCapture={() => setHeroFocused(true)}
          onBlurCapture={(event) => {
            const nextTarget = event.relatedTarget
            if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setHeroFocused(false)
          }}
        >
          {previousHeroSlide !== null && (
            <div
              key={`previous-${activeHeroSlide}`}
              className="hero-image hero-image-previous"
              style={{ backgroundImage: `url("${heroSlides[previousHeroSlide].image}")` }}
              aria-hidden="true"
            />
          )}
          <div
            key={`active-${activeHeroSlide}`}
            className="hero-image hero-image-active"
            style={{ backgroundImage: `url("${activeSlide.image}")` }}
            role="img"
            aria-label={activeSlide.imageAlt}
          />
          <div className="hero-shade" />
          <div className="hero-content page-width">
            <div className="hero-copy-slide" key={activeHeroSlide}>
              <p className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> {activeSlide.eyebrow}</p>
              <h1>{activeSlide.titleLineOne}<br />{activeSlide.titleLineTwo} <em>{activeSlide.titleEmphasis}</em></h1>
              <p className="hero-copy">{activeSlide.description}</p>
              <div className="hero-actions">
                <a className="button button-gold" href="#trips">Find your safari <ArrowIcon /></a>
                <a className="text-link hero-text-link" href="#about"><span className="hero-secondary-mark" aria-hidden="true">✳</span> Meet your local team</a>
              </div>
              <div className="hero-caption">
                <span className="caption-rule" /> {activeSlide.location} <span className="caption-separator">/</span> {activeSlide.coordinates}
              </div>
            </div>
          </div>
          <div className="hero-side-note">MADE FOR THE MOMENTS THAT STAY</div>
          <a className="scroll-cue" href="#trips" aria-label="Scroll to safari experiences"><span /> Scroll to explore</a>
          <div className="hero-carousel-controls">
            <button type="button" className="hero-carousel-button hero-carousel-arrow" aria-label="Previous featured experience" onClick={() => changeHeroSlide(-1)}>
              <ArrowIcon />
            </button>
            <span className="hero-slide-count" aria-hidden="true">
              <strong>{String(activeHeroSlide + 1).padStart(2, '0')}</strong> / {String(heroSlides.length).padStart(2, '0')}
            </span>
            <div className="hero-slide-indicators" role="group" aria-label="Choose a featured experience">
              {heroSlides.map((slide, index) => (
                <button
                  type="button"
                  key={slide.image}
                  className={`hero-slide-indicator${activeHeroSlide === index ? ' is-active' : ''}`}
                  aria-label={`Show slide ${index + 1}: ${slide.eyebrow}`}
                  aria-current={activeHeroSlide === index ? 'true' : undefined}
                  onClick={() => setHeroSlideState((current) => (
                    current.active === index ? current : { active: index, previous: current.active }
                  ))}
                />
              ))}
            </div>
            <button type="button" className="hero-carousel-button hero-carousel-arrow" aria-label="Next featured experience" onClick={() => changeHeroSlide(1)}>
              <ArrowIcon />
            </button>
            <button
              type="button"
              className="hero-carousel-button hero-carousel-play"
              aria-label={heroAutoPlay ? 'Pause slideshow' : 'Play slideshow'}
              aria-pressed={!heroAutoPlay}
              onClick={() => setHeroAutoPlay((playing) => !playing)}
            >
              <span aria-hidden="true">{heroAutoPlay ? 'Ⅱ' : '▶'}</span>
            </button>
          </div>
        </section>

        <section className="search-wrap page-width" aria-label="Find a safari">
          <form className="search-panel" onSubmit={handleSearch}>
            <label className="search-field">
              <span className="field-icon field-compass" aria-hidden="true">⌕</span>
              <span className="field-copy">
                <span className="field-label">Search by word</span>
                <input
                  type="search"
                  placeholder="Try Maasai Mara or wildlife"
                  aria-label="Search safaris by word"
                  maxLength={100}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </span>
            </label>
            <label className="search-field">
              <span className="field-icon field-pin" aria-hidden="true">⌖</span>
              <span className="field-copy">
                <span className="field-label">Where to?</span>
                <select value={destination} onChange={(event) => setDestination(event.target.value)} aria-label="Choose a destination">
                  <option>Any destination</option>
                  {safariDestinations.map((place) => <option key={place}>{place}</option>)}
                </select>
              </span>
            </label>
            <label className="search-field">
              <span className="field-icon field-compass" aria-hidden="true">✳</span>
              <span className="field-copy">
                <span className="field-label">Experience</span>
                <select
                  value={style}
                  onChange={(event) => setStyle(event.target.value as SafariCategory | 'All experiences')}
                  aria-label="Choose an experience"
                >
                  <option>All experiences</option>
                  <option>Road safari</option>
                  <option>Air safari</option>
                  <option>Safari &amp; beach</option>
                  <option>Beach stay</option>
                </select>
              </span>
            </label>
            <label className="search-field">
              <span className="field-icon field-duration" aria-hidden="true">◷</span>
              <span className="field-copy">
                <span className="field-label">Safari duration</span>
                <select
                  value={duration}
                  onChange={(event) => setDuration(event.target.value)}
                  aria-label="Filter by safari duration"
                >
                  <option value="">Any duration</option>
                  {safariDurationOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </span>
            </label>
            <button className="button search-button" type="submit"><span>Explore trips</span><ArrowIcon /></button>
          </form>
          {searched && !loading && !apiError && (
            <p className="search-feedback" role="status">
              {totalTrips
                ? `${totalTrips} ${totalTrips === 1 ? 'journey' : 'journeys'} to explore.`
                : 'No exact matches yet. Try another destination or ask us to tailor a journey.'}
            </p>
          )}
        </section>

        <section className="trust-strip page-width" aria-label="Why travel with Frenzy Adventures">
          <p>GOOD TRAVEL STARTS WITH GOOD PEOPLE</p>
          <div className="trust-items">
            <span><span className="trust-icon">✳</span> Kenyan-owned &amp; locally led</span>
            <span><span className="trust-icon">↗</span> Tailor-made, never one-size-fits-all</span>
            <span><span className="trust-icon">♡</span> Thoughtful travel, lasting memories</span>
          </div>
        </section>

        <section className="section trips-section" id="trips">
          <div className="page-width">
            <div className="section-heading trips-heading">
              <div>
                <p className="eyebrow"><span className="eyebrow-line" /> A good place to begin</p>
                <h2>Find your kind<br className="mobile-break" /> of <em>adventure.</em></h2>
              </div>
              <p className="section-intro">A few much-loved ways to explore. Every itinerary can be made your own, right down to the little details.</p>
            </div>

            {loading ? (
              <p className="api-state" role="status">Loading safari journeys…</p>
            ) : apiError ? (
              <div className="api-state" role="alert">
                <p>We couldn’t load safari journeys: {apiError}</p>
                <button className="text-link" type="button" onClick={() => setRetryCount((count) => count + 1)}>Try again</button>
              </div>
            ) : trips.length > 0 ? (
              <div className="trip-grid">
                {trips.map((trip) => (
                  <article className={`trip-card${trip.featured ? ' trip-featured' : ''}`} key={trip.slug}>
                    <a className="trip-image-link" href={trip.url} {...safariLinkAttributes(trip.url)} aria-label={`View ${trip.title}`}>
                      <img className="trip-image" src={trip.image} alt={trip.imageAlt} loading="lazy" />
                      <span className="trip-tag">{trip.category}</span>
                      <span className="trip-image-arrow"><ArrowIcon diagonal /></span>
                    </a>
                    <div className="trip-body">
                      <div className="trip-meta"><span>{trip.days}</span><span className="meta-dot" /><span>{trip.place}</span></div>
                      <h3><a href={trip.url} {...safariLinkAttributes(trip.url)}>{trip.title}</a></h3>
                      <div className="trip-foot">
                        <span className="trip-price">{trip.price}</span>
                        <a className="trip-details" href={trip.url} {...safariLinkAttributes(trip.url)}>The details <ArrowIcon /></a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-results">
                <p>That exact combination is a little off the beaten track.</p>
                <a className="text-link" href={whatsapp} target="_blank" rel="noreferrer">Let’s build it together <ArrowIcon /></a>
              </div>
            )}
            {!loading && !apiError && totalTrips > trips.length && (
              <div className="section-bottom">
                <p>More ways to make the wild yours.</p>
                <a className="button button-outline" href="/safaris">See all safari packages <ArrowIcon /></a>
              </div>
            )}
          </div>
        </section>

        <section className="destination-section" id="destinations">
          <div className="page-width">
            <div className="section-heading destination-heading">
              <div>
                <p className="eyebrow"><span className="eyebrow-line" /> A country of many worlds</p>
                <h2>Top Parks<br /> You <em>Can Visit.</em></h2>
              </div>
              <div className="destination-intro">
                <p>From the red earth of Tsavo to the great sweep of the Mara, Kenya is full of places that stay with you. Start dreaming.</p>
                <a className="text-link" href={whatsapp} target="_blank" rel="noreferrer">Ask a local expert <ArrowIcon /></a>
              </div>
            </div>
            <div className="destination-grid">
              {destinations.map((place, index) => (
                <a
                  className={`destination-card ${place.className}`}
                  href={whatsappFor(`Hello Frenzy Adventures, I'd love to explore ${place.name}.`)}
                  target="_blank"
                  rel="noreferrer"
                  key={place.name}
                >
                  <img src={place.image} alt={place.imageAlt} loading="lazy" />
                  <span className="destination-number">0{index + 1}</span>
                  <span className="destination-card-content">
                    <span className="destination-detail">{place.detail}</span>
                    <span className="destination-name">{place.name}<ArrowIcon diagonal /></span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="accreditation-section" aria-labelledby="accreditation-title">
          <div className="page-width accreditation-layout">
            <div className="accreditation-heading">
              <p className="eyebrow"><span className="eyebrow-line" /> Why book with us</p>
              <h2 id="accreditation-title">Accreditation &amp;<br /><em>booking security.</em></h2>
              <p>Travel with confidence. Our business is registered, independently reviewed, and supported by clear, direct communication from the first enquiry.</p>
              <a className="text-link" href={whatsapp} target="_blank" rel="noreferrer">Talk to our team <ArrowIcon /></a>
            </div>

            <div className="accreditation-content">
              <div className="accreditation-grid">
                <a
                  className="accreditation-card accreditation-card-wide"
                  href="https://www.tourism.go.ke/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="View Kenya Tourism Regulatory Authority information"
                >
                  <span className="accreditation-status"><span /> Registered operator</span>
                  <img
                    src={`${media}/2026/05/tourism-regulation-1024x305.jpg`}
                    alt="Kenya Tourism Regulatory Authority registration"
                    loading="lazy"
                  />
                  <span className="accreditation-card-label">Kenya Tourism Regulatory Authority <ArrowIcon diagonal /></span>
                </a>

                <a
                  className="accreditation-card"
                  href="https://www.safaribookings.com/reviews/p5085"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Read Frenzy Adventures reviews on SafariBookings"
                >
                  <span className="accreditation-status"><span /> Independent reviews</span>
                  <span className="accreditation-logo accreditation-safaribookings" aria-label="SafariBookings">
                    <strong>Safari<span>Bookings</span></strong>
                    <small>★★★★★</small>
                  </span>
                  <span className="accreditation-card-label">SafariBookings <ArrowIcon diagonal /></span>
                </a>

                <a
                  className="accreditation-card"
                  href="https://www.trustpilot.com/review/frenzyadventures.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Read Frenzy Adventures reviews on Trustpilot"
                >
                  <span className="accreditation-status"><span /> Guest feedback</span>
                  <img
                    className="accreditation-logo"
                    src={`${media}/2025/11/trustpilot.png`}
                    alt="Trustpilot"
                    loading="lazy"
                  />
                  <span className="accreditation-card-label">Trustpilot <ArrowIcon diagonal /></span>
                </a>

                <a
                  className="accreditation-card"
                  href="https://www.tripadvisor.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Visit TripAdvisor"
                >
                  <span className="accreditation-status"><span /> Global platform</span>
                  <img
                    className="accreditation-logo accreditation-logo-tripadvisor"
                    src="https://static.tacdn.com/img2/brand_refresh/Tripadvisor_lockup_horizontal_secondary_registered.svg"
                    alt="TripAdvisor"
                    loading="lazy"
                  />
                  <span className="accreditation-card-label">TripAdvisor <ArrowIcon diagonal /></span>
                </a>

                <a
                  className="accreditation-card"
                  href="https://www.touristlink.com/user/angeline-mwikali.html?sereferer=497C3272"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Visit Frenzy Adventures on TouristLink"
                >
                  <span className="accreditation-status"><span /> Travel community</span>
                  <img
                    className="accreditation-logo"
                    src={`${media}/2025/11/tourist.png`}
                    alt="TouristLink"
                    loading="lazy"
                  />
                  <span className="accreditation-card-label">TouristLink <ArrowIcon diagonal /></span>
                </a>
              </div>

              <div className="booking-security-strip" aria-label="Booking security features">
                <div><span className="security-icon" aria-hidden="true">⌁</span><span><strong>Direct enquiries</strong><small>Confirm details with our team</small></span></div>
                <div><span className="security-icon" aria-hidden="true">✓</span><span><strong>Clear itineraries</strong><small>Know what is included</small></span></div>
                <div><span className="security-icon" aria-hidden="true">◎</span><span><strong>Personal support</strong><small>From planning to travel</small></span></div>
              </div>
            </div>
          </div>
        </section>

        <AboutSection />

        <section className="closing-cta" id="contact">
          <div className="closing-image" />
          <div className="closing-overlay" />
          <div className="closing-content">
            <p className="eyebrow"><span className="eyebrow-line" /> Your story starts here</p>
            <h2>So, where will<br />the wild take <em>you?</em></h2>
            <p>Share a little about the trip you have in mind. We’ll take it from there.</p>
            <a className="button button-gold" href={whatsapp} target="_blank" rel="noreferrer">Let’s plan something wild <ArrowIcon /></a>
            <a className="closing-email" href="mailto:bookings@frenzyadventures.com">bookings@frenzyadventures.com</a>
          </div>
        </section>
      </main>

      <ReviewHighlights />
      <Footer backHref="#home" />

      <a className="whatsapp-float" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with Frenzy Adventures on WhatsApp">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.9a8.2 8.2 0 1 1 16-3.4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M8.2 7.8c.2-.4.4-.4.7-.4h.4c.2 0 .4.1.5.4l.7 1.6c.1.3.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7.5.9 1.3 1.7 2.2 2.2.3.2.5.2.7 0l.6-.7c.2-.2.4-.3.7-.2l1.5.7c.3.1.4.3.4.5 0 .3-.2 1.2-.8 1.6-.6.5-1.3.7-2 .5-1.2-.3-2.7-1-4-2.3-1.1-1.1-2-2.5-2.3-3.5-.3-.8 0-1.6.4-2.1Z" fill="currentColor" />
        </svg>
      </a>
    </>
  )
}

function AboutPage() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    document.title = 'About Us | Frenzy Adventures'
  }, [])

  return (
    <>
      <AnnouncementBar />
      <header className="site-header">
        <div className="header-inner">
          <Brand homeHref="/" />
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
          </button>
          <nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">
            <SafariNavigationMenu menuOpen={menuOpen} onNavigate={() => setMenuOpen(false)} />
            <a href="/#destinations" onClick={() => setMenuOpen(false)}>Parks</a>
            <a href="/about" aria-current="page" onClick={() => setMenuOpen(false)}>About Us</a>
            <a href="/#contact" onClick={() => setMenuOpen(false)}>Contact</a>
            <a href="/gallery" onClick={() => setMenuOpen(false)}>Gallery</a>
            <LanguageSelector />
            <InquiryButton onOpen={() => setMenuOpen(false)} />
          </nav>
        </div>
      </header>

      <main>
        <section className="catalog-hero about-page-hero">
          <div className="page-width">
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <a href="/">Home</a><span>/</span><span aria-current="page">About Us</span>
            </nav>
            <p className="eyebrow"><span className="eyebrow-line" /> Meet your Kenya safari team</p>
            <h1>About Us</h1>
            <p className="catalog-hero-copy">Frenzy Adventures Limited is a fully registered company under Kenyan law. We have highly skilled professionals for efficient service delivery. We offer a wide range of travel, hotel accommodation, sightseeing, budget packages, safaris &amp; excursions to the travel market in east Africa. We are represented on safari Bookings</p>
          </div>
        </section>

        <AboutSection />

        <section className="about-page-details">
          <div className="page-width">
            <div className="about-page-details-heading">
              <h2>Why Us</h2>
            </div>
            <div className="about-page-details-grid">
              <article className="about-page-detail">
                <h3>Convenience</h3>
                <p>Frenzy Adventures can arrange transfers, accommodation, safaris, and excursions, helping save the cost, time, and hassle of coordinating with different service providers.</p>
              </article>
              <article className="about-page-detail">
                <h3>Customer Oriented</h3>
                <p>If an unexpected problem arises during your stay, we will go the extra mile to help resolve it.</p>
              </article>
              <article className="about-page-detail">
                <h3>Personalized Service</h3>
                <p>We stay in close contact with guests, especially during arrival, their stay, and departure. After booking, a multilingual contact person is available through our 24-hour support line.</p>
              </article>
              <article className="about-page-detail">
                <h3>Value For Money</h3>
                <p>Our products are competitively priced to provide value for money.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="closing-cta">
          <div className="closing-image" />
          <div className="closing-overlay" />
          <div className="closing-content">
            <p className="eyebrow"><span className="eyebrow-line" /> Your story starts here</p>
            <h2>So, where will<br />the wild take <em>you?</em></h2>
            <p>Tell us what you have in mind, and our team will help shape your next journey.</p>
            <a className="button button-gold" href={whatsapp} target="_blank" rel="noreferrer">Let’s plan something wild <ArrowIcon /></a>
            <a className="closing-email" href="mailto:bookings@frenzyadventures.com">bookings@frenzyadventures.com</a>
          </div>
        </section>
      </main>

      <ReviewHighlights />
      <Footer backHref="/" backLabel="Back to home ↑" />
      <a className="whatsapp-float" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with Frenzy Adventures on WhatsApp">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.9a8.2 8.2 0 1 1 16-3.4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M8.2 7.8c.2-.4.4-.4.7-.4h.4c.2 0 .4.1.5.4l.7 1.6c.1.3.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7.5.9 1.3 1.7 2.2 2.2.3.2.5.2.7 0l.6-.7c.2-.2.4-.3.7-.2l1.5.7c.3.1.4.3.4.5 0 .3-.2 1.2-.8 1.6-.6.5-1.3.7-2 .5-1.2-.3-2.7-1-4-2.3-1.1-1.1-2-2.5-2.3-3.5-.3-.8 0-1.6.4-2.1Z" fill="currentColor" />
        </svg>
      </a>
    </>
  )
}

function GalleryPage() {
  const [category, setCategory] = useState<'All' | GalleryCategory>('All')
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const filteredItems = category === 'All'
    ? galleryItems
    : galleryItems.filter((item) => item.category === category)

  useEffect(() => {
    document.title = 'Gallery | Frenzy Adventures'
  }, [])

  useEffect(() => {
    if (selectedIndex === null) return

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setSelectedIndex(null)
      if (event.key === 'ArrowRight') setSelectedIndex((index) => (
        index === null ? null : (index + 1) % filteredItems.length
      ))
      if (event.key === 'ArrowLeft') setSelectedIndex((index) => (
        index === null ? null : (index - 1 + filteredItems.length) % filteredItems.length
      ))
    }

    document.body.classList.add('gallery-lightbox-open')
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.classList.remove('gallery-lightbox-open')
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [filteredItems.length, selectedIndex])

  function moveLightbox(direction: number) {
    setSelectedIndex((index) => {
      if (index === null) return null
      return (index + direction + filteredItems.length) % filteredItems.length
    })
  }

  return (
    <>
      <AnnouncementBar />
      <header className="site-header">
        <div className="header-inner">
          <Brand homeHref="/" />
          <nav className="main-nav" aria-label="Main navigation">
            <a href="/safaris">Safari Experiences</a>
            <a href="/#destinations">Parks</a>
            <a href="/about">About Us</a>
            <a href="/gallery" aria-current="page">Gallery</a>
            <LanguageSelector />
            <InquiryButton />
          </nav>
        </div>
      </header>

      <main>
        <section className="gallery-hero">
          <div className="page-width">
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <a href="/">Home</a><span>/</span><span aria-current="page">Gallery</span>
            </nav>
            <p className="eyebrow"><span className="eyebrow-line" /> Kenya, through our eyes</p>
            <h1>Moments from<br />the <em>wild.</em></h1>
            <p className="gallery-hero-copy">Small encounters, wide horizons, and the people who make every journey personal.</p>
          </div>
        </section>

        <section className="gallery-section page-width" aria-label="Frenzy Adventures photo gallery">
          <div className="gallery-toolbar">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> The collection</p>
              <h2>Scenes worth keeping</h2>
            </div>
            <div className="gallery-filters" aria-label="Filter gallery">
              {(['All', 'Wildlife', 'Landscapes', 'Safari life'] as const).map((filter) => (
                <button
                  type="button"
                  className={category === filter ? 'is-active' : ''}
                  aria-pressed={category === filter}
                  onClick={() => {
                    setCategory(filter)
                    setSelectedIndex(null)
                  }}
                  key={filter}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="gallery-grid">
            {filteredItems.map((item, index) => (
              <button
                type="button"
                className={`gallery-item gallery-item-${(index % 7) + 1}`}
                onClick={() => setSelectedIndex(index)}
                aria-label={`Open photo: ${item.alt}`}
                key={item.src}
              >
                <img src={item.src} alt={item.alt} loading="lazy" />
                <span className="gallery-item-shade" />
                <span className="gallery-item-caption">
                  <span>{item.category}</span>
                  <strong>{item.alt}</strong>
                  <span className="gallery-expand" aria-hidden="true">↗</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="gallery-cta">
          <div className="page-width gallery-cta-inner">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> Your turn</p>
              <h2>Make your own<br /><em>wild memories.</em></h2>
            </div>
            <a className="button button-gold" href={whatsapp} target="_blank" rel="noreferrer">Plan a safari <ArrowIcon /></a>
          </div>
        </section>
      </main>

      {selectedIndex !== null && (
        <div className="gallery-lightbox" role="dialog" aria-modal="true" aria-label="Photo preview" onMouseDown={() => setSelectedIndex(null)}>
          <button className="gallery-lightbox-close" type="button" aria-label="Close photo" onClick={() => setSelectedIndex(null)}>×</button>
          <button className="gallery-lightbox-arrow gallery-lightbox-prev" type="button" aria-label="Previous photo" onClick={(event) => { event.stopPropagation(); moveLightbox(-1) }}>
            <ArrowIcon />
          </button>
          <figure onMouseDown={(event) => event.stopPropagation()}>
            <img src={filteredItems[selectedIndex].src} alt={filteredItems[selectedIndex].alt} />
            <figcaption>
              <span>{filteredItems[selectedIndex].category}</span>
              <strong>{filteredItems[selectedIndex].alt}</strong>
              <small>{selectedIndex + 1} / {filteredItems.length}</small>
            </figcaption>
          </figure>
          <button className="gallery-lightbox-arrow gallery-lightbox-next" type="button" aria-label="Next photo" onClick={(event) => { event.stopPropagation(); moveLightbox(1) }}>
            <ArrowIcon />
          </button>
        </div>
      )}

      <ReviewHighlights />
      <Footer backHref="/" />
    </>
  )
}

function SafarisPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<SafariCategory | 'All styles'>(() => (
    getSafariFilterFromQuery('category', safariCategories) ?? 'All styles'
  ))
  const [destination, setDestination] = useState('Any destination')
  const [duration, setDuration] = useState('')
  const [trips, setTrips] = useState<Trip[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [categories, setCategories] = useState<SafariCategory[]>([...safariCategories])
  const [availableDestinations, setAvailableDestinations] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [filtersError, setFiltersError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    document.title = 'All Kenya Safaris | Frenzy Adventures'
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setFiltersError('')

    getSafariFilters(controller.signal)
      .then(({ data }) => {
        setCategories(data.categories)
        setAvailableDestinations(data.destinations)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setFiltersError(getErrorMessage(error))
      })

    return () => controller.abort()
  }, [retryCount])

  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => {
      setLoading(true)
      setApiError('')
      const durationFilter = safariDurationOptions.find((option) => option.value === duration)

      getSafaris({
        ...(query.trim() ? { q: query.trim() } : {}),
        ...(category === 'All styles' ? {} : { category }),
        ...(destination === 'Any destination' ? {} : { destination }),
        ...(durationFilter ? {
          durationMin: durationFilter.min,
          ...(durationFilter.max ? { durationMax: durationFilter.max } : {}),
        } : {}),
        page,
        limit: 24,
      }, controller.signal)
        .then((response) => {
          setTrips(response.items)
          setTotal(response.total)
          setTotalPages(response.totalPages)
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) {
            setTrips([])
            setTotal(0)
            setApiError(getErrorMessage(error))
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false)
        })
    }, query ? 250 : 0)

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [category, destination, duration, page, query, retryCount])

  function clearFilters() {
    setQuery('')
    setCategory('All styles')
    setDestination('Any destination')
    setDuration('')
    setPage(1)
  }

  return (
    <>
      <AnnouncementBar />
      <header className="site-header">
        <div className="header-inner">
          <Brand homeHref="/" />
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
          </button>
          <nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">
            <SafariNavigationMenu menuOpen={menuOpen} onNavigate={() => setMenuOpen(false)} />
            <a href="/#destinations" onClick={() => setMenuOpen(false)}>Parks</a>
            <a href="/about" onClick={() => setMenuOpen(false)}>About Us</a>
            <a href="/#contact" onClick={() => setMenuOpen(false)}>Contact</a>
            <a href="/gallery" onClick={() => setMenuOpen(false)}>Gallery</a>
            <LanguageSelector />
            <InquiryButton onOpen={() => setMenuOpen(false)} />
          </nav>
        </div>
      </header>

      <main>
        <section className="catalog-hero">
          <div className="page-width">
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <a href="/">Home</a><span>/</span><span aria-current="page">Safari packages</span>
            </nav>
            <p className="eyebrow"><span className="eyebrow-line" /> A little more wild, your way</p>
            <h1>Find your next<br /><em>great escape.</em></h1>
            <p className="catalog-hero-copy">Browse the journeys, wild places, and coast-to-savannah escapes we love sharing.</p>
          </div>
        </section>

        <section className="catalog-section page-width" aria-labelledby="catalog-title">
          <div className="catalog-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> The full collection</p>
              <h2 id="catalog-title">Safari packages</h2>
            </div>
            <p>Find a trip that feels like you. Then let our local team make it yours.</p>
          </div>

          <div className="catalog-toolbar">
            <label className="catalog-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder="Search trips or places"
                aria-label="Search trips or places"
                maxLength={100}
                value={query}
                onChange={(event) => {
                  setPage(1)
                  setQuery(event.target.value)
                }}
              />
            </label>
            <label className="catalog-select">
              <span>Experience</span>
              <select
                aria-label="Filter by experience"
                value={category}
                onChange={(event) => {
                  setPage(1)
                  setCategory(event.target.value as SafariCategory | 'All styles')
                }}
              >
                <option>All styles</option>
                {categories.map((style) => <option key={style}>{style}</option>)}
              </select>
            </label>
            <label className="catalog-select">
              <span>Destination</span>
              <select
                aria-label="Filter by destination"
                value={destination}
                onChange={(event) => {
                  setPage(1)
                  setDestination(event.target.value)
                }}
              >
                <option>Any destination</option>
                {availableDestinations.map((place) => <option key={place}>{place}</option>)}
              </select>
            </label>
            <label className="catalog-select">
              <span>Safari duration</span>
              <select
                aria-label="Filter by safari duration"
                value={duration}
                onChange={(event) => {
                  setPage(1)
                  setDuration(event.target.value)
                }}
              >
                <option value="">Any duration</option>
                {safariDurationOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            {(query || category !== 'All styles' || destination !== 'Any destination' || duration) && (
              <button className="catalog-reset" type="button" onClick={clearFilters}>Clear filters</button>
            )}
          </div>

          {filtersError && !apiError && (
            <div className="api-state" role="status">
              <p>Safari filters could not be loaded: {filtersError}</p>
              <button className="text-link" type="button" onClick={() => setRetryCount((count) => count + 1)}>Retry filters</button>
            </div>
          )}

          <div className="catalog-results" aria-live="polite">
            <span>{loading || apiError ? '—' : `${total} ${total === 1 ? 'journey' : 'journeys'}`}</span>
            <span>Thoughtful trips, made for the way you travel</span>
          </div>

          {loading ? (
            <p className="api-state" role="status">Loading safari journeys…</p>
          ) : apiError ? (
            <div className="api-state" role="alert">
              <p>We couldn’t load safari journeys: {apiError}</p>
              <button className="text-link" type="button" onClick={() => setRetryCount((count) => count + 1)}>Try again</button>
            </div>
          ) : trips.length ? (
            <div className="catalog-grid">
              {trips.map((trip) => (
                <article className="trip-card catalog-card" key={trip.slug}>
                  <a className="trip-image-link" href={trip.url} {...safariLinkAttributes(trip.url)} aria-label={`View ${trip.title}`}>
                    <img className="trip-image" src={trip.image} alt={trip.imageAlt} loading="lazy" />
                    <span className="trip-tag">{trip.category}</span>
                    <span className="trip-image-arrow"><ArrowIcon diagonal /></span>
                  </a>
                  <div className="trip-body">
                    <div className="trip-meta"><span>{trip.days}</span><span className="meta-dot" /><span>{trip.place}</span></div>
                    <h3><a href={trip.url} {...safariLinkAttributes(trip.url)}>{trip.title}</a></h3>
                    <div className="trip-foot">
                      <span className="trip-price">{trip.price}</span>
                      <a className="trip-details" href={trip.url} {...safariLinkAttributes(trip.url)}>View safari <ArrowIcon /></a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-results">
              <p>No trips match those filters yet. Try another destination or travel style.</p>
              <button className="text-link catalog-empty-reset" type="button" onClick={clearFilters}>
                Show all safaris <ArrowIcon />
              </button>
            </div>
          )}

          {!loading && !apiError && totalPages > 1 && (
            <nav className="catalog-pagination" aria-label="Safari pages">
              <button type="button" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button>
              <span>Page {page} of {totalPages}</span>
              <button type="button" disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>Next</button>
            </nav>
          )}
        </section>

        <section className="catalog-cta">
          <div className="page-width catalog-cta-inner">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> Made around you</p>
              <h2>Don’t see your kind<br />of <em>wild?</em></h2>
            </div>
            <div>
              <p>Tell us what you’re dreaming of and our Kenya-based team will help shape the right journey.</p>
              <a className="button button-gold" href={whatsapp} target="_blank" rel="noreferrer">Plan a tailor-made trip <ArrowIcon /></a>
            </div>
          </div>
        </section>
      </main>

      <ReviewHighlights />
      <Footer backHref="#catalog-title" />
      <a className="whatsapp-float" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with Frenzy Adventures on WhatsApp">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.9a8.2 8.2 0 1 1 16-3.4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M8.2 7.8c.2-.4.4-.4.7-.4h.4c.2 0 .4.1.5.4l.7 1.6c.1.3.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7.5.9 1.3 1.7 2.2 2.2.3.2.5.2.7 0l.6-.7c.2-.2.4-.3.7-.2l1.5.7c.3.1.4.3.4.5 0 .3-.2 1.2-.8 1.6-.6.5-1.3.7-2 .5-1.2-.3-2.7-1-4-2.3-1.1-1.1-2-2.5-2.3-3.5-.3-.8 0-1.6.4-2.1Z" fill="currentColor" />
        </svg>
      </a>
    </>
  )
}

function SafariBookingForm({ safari }: { safari: SafariDetail }) {
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'warning' | 'error'; message: string } | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = fields.get('name')
    const email = fields.get('email')
    const phone = fields.get('phone')
    const message = fields.get('message')

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof phone !== 'string' ||
      typeof message !== 'string'
    ) {
      setFeedback({ type: 'error', message: 'Please complete all booking form fields and try again.' })
      return
    }

    setSubmitting(true)
    setFeedback(null)

    try {
      const response = await submitSafariInquiry({
        name,
        email,
        phone,
        safariSlug: safari.slug,
        message,
        consentToContact: true,
      })
      form.reset()
      setFeedback(response.data.notificationSent
        ? { type: 'success', message: 'Thanks for your enquiry. Your request has been received and emailed to our team.' }
        : { type: 'warning', message: 'Your enquiry has been saved, but the notification email could not be sent. Please contact us directly if you need a quick response.' })
    } catch (error: unknown) {
      setFeedback({ type: 'error', message: getErrorMessage(error) })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="safari-booking-card" aria-labelledby="safari-booking-title">
      <p className="eyebrow"><span className="eyebrow-line" /> Start planning</p>
      <h2 id="safari-booking-title">Book Your Tour</h2>
      <p className="safari-booking-intro">Share your details and our team will follow up about {safari.title}.</p>
      <form className="safari-booking-form" onSubmit={handleSubmit}>
        <div className="safari-booking-field">
          <label htmlFor="booking-name">Full Name <span aria-hidden="true">*</span></label>
          <input
            id="booking-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            minLength={2}
            maxLength={100}
            required
          />
        </div>
        <div className="safari-booking-field">
          <label htmlFor="booking-email">Email Address <span aria-hidden="true">*</span></label>
          <input
            id="booking-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email address"
            maxLength={254}
            required
          />
        </div>
        <div className="safari-booking-field">
          <label htmlFor="booking-phone">Phone Number <span aria-hidden="true">*</span></label>
          <input
            id="booking-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Enter your phone number"
            minLength={7}
            maxLength={32}
            required
          />
        </div>
        <div className="safari-booking-field safari-booking-message-field">
          <label htmlFor="booking-message">Write Your Message <span aria-hidden="true">*</span></label>
          <textarea
            id="booking-message"
            name="message"
            rows={5}
            minLength={5}
            maxLength={2000}
            placeholder="Tell us your preferred dates, group size, or any questions."
            required
          />
        </div>
        <label className="safari-booking-consent">
          <input name="consent" type="checkbox" required />
          <span>I agree to be contacted about this enquiry.</span>
        </label>
        {feedback && (
          <p className={`safari-booking-feedback ${feedback.type}`} role={feedback.type === 'error' ? 'alert' : 'status'}>
            {feedback.message}
          </p>
        )}
        <button className="button button-gold safari-booking-submit" type="submit" disabled={submitting}>
          {submitting ? 'Sending…' : 'Submit Now'} <ArrowIcon />
        </button>
      </form>
    </section>
  )
}

function SafariDetailPage({ slug }: { slug: string }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [safari, setSafari] = useState<SafariDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')

    getSafari(slug, controller.signal)
      .then(setSafari)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [retryCount, slug])

  useEffect(() => {
    document.title = safari ? `${safari.title} | Frenzy Adventures` : 'Safari details | Frenzy Adventures'
  }, [safari])

  const coverImage = safari?.images.find((image) => image.isCover) ?? safari?.images[0]
  const bookingLink = safari
    ? whatsappFor(`Hello Frenzy Adventures, I’d like to enquire about the ${safari.title}.`)
    : whatsapp

  return (
    <>
      <AnnouncementBar />
      <header className="site-header">
        <div className="header-inner">
          <Brand homeHref="/" />
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span />
          </button>
          <nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">
            <a href="/safaris" onClick={() => setMenuOpen(false)}>Safari Experiences</a>
            <a href="/#destinations" onClick={() => setMenuOpen(false)}>Parks</a>
            <a href="/about" onClick={() => setMenuOpen(false)}>About Us</a>
            <a href="/#contact" onClick={() => setMenuOpen(false)}>Contact</a>
            <a href="/gallery" onClick={() => setMenuOpen(false)}>Gallery</a>
            <LanguageSelector />
            <InquiryButton onOpen={() => setMenuOpen(false)} />
          </nav>
        </div>
      </header>

      <main>
        {loading ? (
          <section className="page-width safari-detail-state" role="status">Loading safari details…</section>
        ) : error ? (
          <section className="page-width safari-detail-state" role="alert">
            <p>We couldn’t load this safari: {error}</p>
            <button className="text-link" type="button" onClick={() => setRetryCount((count) => count + 1)}>Try again</button>
            <a className="text-link" href="/safaris">Back to safari packages <ArrowIcon /></a>
          </section>
        ) : safari ? (
          <>
            <section className="safari-detail-hero">
              {coverImage && <img className="safari-detail-cover" src={coverImage.url} alt={coverImage.altText} />}
              <div className="safari-detail-shade" />
              <div className="page-width safari-detail-hero-content">
                <nav className="breadcrumbs" aria-label="Breadcrumb">
                  <a href="/">Home</a><span>/</span><a href="/safaris">Safari packages</a><span>/</span>
                  <span aria-current="page">{safari.title}</span>
                </nav>
                <p className="eyebrow"><span className="eyebrow-line" /> {safari.category} · {safari.days}</p>
                <h1>{safari.title}</h1>
                <p className="safari-detail-place">{safari.place}</p>
              </div>
            </section>

            <section className="safari-detail-content page-width">
              <div className="safari-detail-grid">
                <div className="safari-detail-main">
                  <section className="safari-detail-intro">
                    <p className="eyebrow"><span className="eyebrow-line" /> The journey</p>
                    <h2>{safari.days} in the wild.</h2>
                    <p>{safari.summary || 'Get in touch with our local team to tailor this safari to your plans.'}</p>
                  </section>

                  {safari.itinerary.length > 0 && (
                    <section className="safari-itinerary" aria-labelledby="itinerary-title">
                      <p className="eyebrow"><span className="eyebrow-line" /> Day by day</p>
                      <h2 id="itinerary-title">Your itinerary</h2>
                      <div className="safari-itinerary-list">
                        {safari.itinerary.map((day) => (
                          <article className="safari-day" key={day.day}>
                            <span className="safari-day-number">DAY {String(day.day).padStart(2, '0')}</span>
                            <div>
                              <h3>{day.title}</h3>
                              <p>{day.description}</p>
                              {day.accommodation && <p className="safari-accommodation">Overnight: {day.accommodation}</p>}
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  )}

                  {safari.pricingOptions.length > 0 && (
                    <section className="safari-pricing" aria-labelledby="safari-pricing-title">
                      <p className="eyebrow"><span className="eyebrow-line" /> Seasonal rates</p>
                      <h2 id="safari-pricing-title">Pricing options</h2>
                      <p className="safari-pricing-note">Rates are per person sharing and vary by group size, season, vehicle, and accommodation where listed.</p>
                      <div className="safari-pricing-table-wrap">
                        <table aria-label="Safari pricing options">
                          <thead>
                            <tr>
                              <th scope="col">Group</th>
                              <th scope="col">Vehicle</th>
                              <th scope="col">Accommodation</th>
                              <th scope="col">Season</th>
                              <th scope="col">Price per person</th>
                            </tr>
                          </thead>
                          <tbody>
                            {safari.pricingOptions.map((option, index) => (
                              <tr key={`${option.vehicle ?? ''}-${option.accommodation ?? ''}-${option.travelers}-${option.season ?? ''}-${index}`}>
                                <td>{option.travelers} people</td>
                                <td>{option.vehicle ?? '—'}</td>
                                <td>{option.accommodation ?? '—'}</td>
                                <td>{option.season ?? '—'}</td>
                                <td>{formatCurrency(option.pricePerPerson, option.currency)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  )}

                  {(safari.inclusions.length > 0 || safari.exclusions.length > 0) && (
                    <section className="safari-inclusions">
                      {safari.inclusions.length > 0 && (
                        <div>
                          <h2>Included</h2>
                          <ul>{safari.inclusions.map((item) => <li key={item}>{item}</li>)}</ul>
                        </div>
                      )}
                      {safari.exclusions.length > 0 && (
                        <div>
                          <h2>Not included</h2>
                          <ul>{safari.exclusions.map((item) => <li key={item}>{item}</li>)}</ul>
                        </div>
                      )}
                    </section>
                  )}
                  <SafariBookingForm safari={safari} />
                </div>

                <aside className="safari-detail-sidebar">
                  {(safari.pricingTiers.length > 0 || safari.pricingOptions.length > 0) && (
                    <section className="safari-price-card" aria-labelledby="safari-prices-title">
                      <p className="eyebrow"><span className="eyebrow-line" /> Safari rates</p>
                      {safari.pricingOptions.length > 0 ? (
                        <>
                          <h2 id="safari-prices-title">
                            From {formatCurrency(
                              Math.min(...safari.pricingOptions.map((option) => option.pricePerPerson)),
                              safari.pricingOptions[0].currency,
                            )}
                          </h2>
                          <p className="safari-price-note">Per person sharing. Rates vary by season, vehicle, and accommodation; see the full options for details.</p>
                        </>
                      ) : (
                        <>
                          <h2 id="safari-prices-title">Price per person</h2>
                          <table>
                            <thead><tr><th scope="col">Group size</th><th scope="col">Each</th></tr></thead>
                            <tbody>
                              {safari.pricingTiers.map((tier) => (
                                <tr key={tier.travelers}>
                                  <td>{tier.travelers} {tier.travelers === 1 ? 'person' : 'people'}</td>
                                  <td>{formatCurrency(tier.pricePerPerson, tier.currency)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <p className="safari-price-note">Rates shown per person in USD. Contact us to confirm availability and final pricing.</p>
                        </>
                      )}
                      <a className="button button-gold safari-booking-button" href={bookingLink} target="_blank" rel="noreferrer">
                        Ask about this safari <ArrowIcon />
                      </a>
                    </section>
                  )}
                  {safari.externalUrl && (
                    <a className="safari-source-link" href={safari.externalUrl} target="_blank" rel="noreferrer">
                      View the original safari listing <ArrowIcon diagonal />
                    </a>
                  )}
                </aside>
              </div>
            </section>
          </>
        ) : null}
      </main>

      <ReviewHighlights />
      <Footer backHref="/safaris" backLabel="Back to safari packages ↑" />
      <a className="whatsapp-float" href={whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with Frenzy Adventures on WhatsApp">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.9a8.2 8.2 0 1 1 16-3.4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M8.2 7.8c.2-.4.4-.4.7-.4h.4c.2 0 .4.1.5.4l.7 1.6c.1.3.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7.5.9 1.3 1.7 2.2 2.2.3.2.5.2.7 0l.6-.7c.2-.2.4-.3.7-.2l1.5.7c.3.1.4.3.4.5 0 .3-.2 1.2-.8 1.6-.6.5-1.3.7-2 .5-1.2-.3-2.7-1-4-2.3-1.1-1.1-2-2.5-2.3-3.5-.3-.8 0-1.6.4-2.1Z" fill="currentColor" />
        </svg>
      </a>
    </>
  )
}

function App() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
  if (pathname === '/about') return <AboutPage />
  if (pathname === '/safaris') return <SafarisPage />
  if (pathname === '/gallery') return <GalleryPage />
  if (pathname.startsWith('/safaris/')) return <SafariDetailPage slug={pathname.slice('/safaris/'.length)} />
  return <HomePage />
}

export default App
