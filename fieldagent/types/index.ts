export interface BrandProfile {
  id: string
  clerk_user_id: string
  slug: string
  name: string
  owner_name: string
  phone: string
  website: string
  services: string[]
  service_area: string
  target_customer: 'residential' | 'commercial' | 'both'
  tone: 'professional' | 'friendly' | 'casual'
  primary_color: string
  logo_url: string | null
  stripe_customer_id: string | null
  plan: 'starter' | 'growth' | 'pro'
  created_at: string
}

export interface Customer {
  id: string
  business_id: string
  name: string
  phone: string
  email: string
  address: string
  notes: string
  source: string
  created_at: string
}

export interface Job {
  id: string
  business_id: string
  customer_id: string
  service_type: string
  status: 'scheduled' | 'in-progress' | 'completed' | 'invoiced'
  scheduled_date: string
  notes: string
  photos: string[]
  created_at: string
  customer?: Customer
}

export interface LineItem {
  description: string
  quantity: number
  unit: string
  unit_price: number
  total: number
}

export interface Quote {
  id: string
  business_id: string
  customer_id: string
  job_id: string | null
  line_items: LineItem[]
  total: number
  status: 'draft' | 'sent' | 'accepted' | 'declined'
  sent_at: string | null
  created_at: string
  customer?: Customer
}

export interface Invoice {
  id: string
  business_id: string
  customer_id: string
  job_id: string | null
  invoice_number: string
  line_items: LineItem[]
  total: number
  status: 'unpaid' | 'paid' | 'overdue'
  due_date: string
  paid_at: string | null
  pdf_url: string | null
  created_at: string
  customer?: Customer
}

export interface WebsiteContent {
  id: string
  business_id: string
  hero: {
    headline: string
    subheadline: string
    primary_cta_text: string
    primary_cta_phone: string
    secondary_cta_text: string
  }
  services: Array<{ name: string; description: string; icon: string }>
  about: { headline: string; body: string; trust_signals: string[] }
  why_us: Array<{ title: string; description: string }>
  service_area: { headline: string; cities: string[]; note: string }
  faq: Array<{ question: string; answer: string }>
  testimonials: Array<{ name: string; location: string; text: string; stars: number }>
  contact: { headline: string; phone: string; email: string; hours: string }
  footer: { tagline: string; cities: string[] }
  seo: { page_title: string; meta_description: string }
  updated_at: string
}
