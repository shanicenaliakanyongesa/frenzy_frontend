export const safariCategories = ['Road safari', 'Air safari', 'Safari & beach', 'Beach stay'] as const

export type SafariCategory = (typeof safariCategories)[number]

export type SafariCard = {
  slug: string
  title: string
  days: string
  place: string
  image: string
  imageAlt: string
  category: SafariCategory
  price: string
  url: string
  featured?: boolean
}

export type SafariDetail = SafariCard & {
  summary: string
  images: Array<{ url: string; altText: string; isCover: boolean; sortOrder: number }>
  itinerary: Array<{ day: number; title: string; description: string; accommodation?: string }>
  pricingTiers: Array<{ travelers: number; pricePerPerson: number; currency: string }>
  pricingOptions: Array<{
    travelers: number
    pricePerPerson: number
    currency: string
    season?: string
    vehicle?: string
    accommodation?: string
  }>
  inclusions: string[]
  exclusions: string[]
  externalUrl: string
}

export type DestinationCard = {
  name: string
  detail: string
  image: string
  imageAlt: string
  className: string
}

type ApiErrorResponse = {
  error?: {
    message?: string
  }
}

export type SafariInquiryInput = {
  name: string
  email?: string
  phone?: string
  safariSlug?: string
  adults?: number
  children?: number
  message: string
  consentToContact: true
}

type SafariListResponse = {
  data: SafariCard[]
  pagination: {
    total: number
    page: number
    pageSize: number
    totalPages: number
  }
}

export type SafariFilters = {
  q?: string
  category?: SafariCategory
  destination?: string
  durationMin?: number
  durationMax?: number
  featured?: boolean
  page?: number
  limit?: number
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') ?? ''

async function requestJson<T>(path: string, signal?: AbortSignal, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, signal })
  let payload: unknown

  try {
    payload = await response.json()
  } catch {
    throw new Error(`The API returned an invalid response (${response.status}).`)
  }

  if (!response.ok) {
    const errorResponse = payload as ApiErrorResponse
    throw new Error(errorResponse.error?.message ?? `API request failed (${response.status}).`)
  }

  return payload as T
}

export async function getSafaris(filters: SafariFilters = {}, signal?: AbortSignal) {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.category) params.set('category', filters.category)
  if (filters.destination) params.set('destination', filters.destination)
  if (filters.durationMin !== undefined) params.set('durationMin', String(filters.durationMin))
  if (filters.durationMax !== undefined) params.set('durationMax', String(filters.durationMax))
  if (filters.featured !== undefined) params.set('featured', String(filters.featured))
  if (filters.page) params.set('page', String(filters.page))
  if (filters.limit) params.set('limit', String(filters.limit))

  const query = params.size ? `?${params.toString()}` : ''
  const response = await requestJson<SafariListResponse>(`/api/safaris${query}`, signal)

  return { items: response.data, ...response.pagination }
}

export async function getSafariFilters(signal?: AbortSignal) {
  return requestJson<{ data: { categories: SafariCategory[]; destinations: string[] } }>('/api/safaris/filters', signal)
}

export async function getSafari(slug: string, signal?: AbortSignal) {
  const response = await requestJson<{ data: SafariDetail }>(`/api/safaris/${encodeURIComponent(slug)}`, signal)
  return response.data
}

export async function submitSafariInquiry(inquiry: SafariInquiryInput) {
  return requestJson<{ data: { id: string; status: string; notificationSent: boolean } }>('/api/inquiries', undefined, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(inquiry),
  })
}

export async function getDestinations(signal?: AbortSignal) {
  const response = await requestJson<{ data: DestinationCard[] }>('/api/destinations', signal)
  return response.data
}
