import { createServiceClient } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { WebsiteContent, BrandProfile } from '@/types'

async function getBusinessData(slug: string): Promise<{ brand: BrandProfile; content: WebsiteContent } | null> {
  const supabase = createServiceClient()

  const { data: brand } = await supabase
    .from('businesses')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!brand) return null

  const { data: content } = await supabase
    .from('website_content')
    .select('*')
    .eq('business_id', brand.id)
    .single()

  if (!content) return null

  return { brand, content }
}

type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const result = await getBusinessData(slug)
  if (!result) return {}
  const { content } = result
  const seo = content.seo as unknown as { page_title: string; meta_description: string } | undefined
  return {
    title: seo?.page_title || result.brand.name,
    description: seo?.meta_description || '',
  }
}

export default async function PublicSitePage({ params }: { params: Params }) {
  const { slug } = await params
  const result = await getBusinessData(slug)
  if (!result) notFound()

  const { brand, content } = result
  const c = content as unknown as WebsiteContent
  const primaryColor = brand.primary_color || '#16a34a'

  return (
    <div style={{ '--brand': primaryColor } as React.CSSProperties}>
      {/* Header */}
      <header style={{ backgroundColor: primaryColor }} className="text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            {brand.logo_url ? (
              <img src={brand.logo_url} alt={brand.name} className="h-10 w-auto object-contain brightness-0 invert" />
            ) : (
              <span className="text-xl font-bold">{brand.name}</span>
            )}
          </div>
          <a href={`tel:${brand.phone}`}
            className="rounded-lg bg-white bg-opacity-20 px-4 py-2 text-sm font-semibold hover:bg-opacity-30">
            📞 {brand.phone}
          </a>
        </div>
      </header>

      {/* Hero */}
      {c.hero && (
        <section className="bg-gray-900 text-white py-24 text-center px-4">
          <h1 className="text-4xl font-bold leading-tight mb-4">{c.hero.headline}</h1>
          <p className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto">{c.hero.subheadline}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={`tel:${c.hero.primary_cta_phone}`}
              style={{ backgroundColor: primaryColor }}
              className="rounded-lg px-8 py-3 font-semibold text-white text-lg hover:opacity-90">
              📞 Call Now
            </a>
            <a href="#contact" className="rounded-lg border-2 border-white px-8 py-3 font-semibold text-white text-lg hover:bg-white hover:text-gray-900">
              Get Free Quote
            </a>
          </div>
        </section>
      )}

      {/* Services */}
      {c.services && (
        <section className="py-20 px-4 bg-white">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Services</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {c.services.map((s, i) => (
                <div key={i} className="rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{s.name}</h3>
                  <p className="text-gray-600 text-sm">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* About */}
      {c.about && (
        <section className="py-20 px-4 bg-gray-50">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">{c.about.headline}</h2>
            <p className="text-gray-600 leading-relaxed">{c.about.body}</p>
            <div className="mt-8 flex flex-wrap gap-3 justify-center">
              {c.about.trust_signals?.map((signal, i) => (
                <span key={i} className="rounded-full bg-white border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 shadow-sm">
                  ✓ {signal}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Us */}
      {c.why_us && (
        <section className="py-20 px-4 bg-white">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Why Choose Us</h2>
            <div className="grid gap-8 sm:grid-cols-3">
              {c.why_us.map((w, i) => (
                <div key={i} className="text-center">
                  <div style={{ color: primaryColor }} className="text-4xl mb-3">★</div>
                  <h3 className="font-bold text-gray-900 mb-2">{w.title}</h3>
                  <p className="text-sm text-gray-600">{w.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Service Area */}
      {c.service_area && (
        <section style={{ backgroundColor: primaryColor }} className="py-16 px-4 text-white text-center">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-2xl font-bold mb-4">{c.service_area.headline}</h2>
            <div className="flex flex-wrap gap-2 justify-center">
              {c.service_area.cities?.map((city, i) => (
                <span key={i} className="rounded-full bg-white bg-opacity-20 px-3 py-1 text-sm">{city}</span>
              ))}
            </div>
            {c.service_area.note && <p className="mt-4 text-sm text-white text-opacity-80">{c.service_area.note}</p>}
          </div>
        </section>
      )}

      {/* FAQ */}
      {c.faq && (
        <section className="py-20 px-4 bg-gray-50">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {c.faq.map((f, i) => (
                <div key={i} className="rounded-xl bg-white p-5 border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-2">{f.question}</h3>
                  <p className="text-sm text-gray-600">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact */}
      <section id="contact" className="py-20 px-4 bg-white">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{c.contact?.headline || 'Ready to Get Started?'}</h2>
          <p className="text-gray-600 mb-8">Give us a call or send a message — we respond fast.</p>
          <a href={`tel:${brand.phone}`}
            style={{ backgroundColor: primaryColor }}
            className="inline-block rounded-lg px-8 py-4 text-lg font-bold text-white hover:opacity-90">
            📞 {brand.phone}
          </a>
          <p className="mt-4 text-sm text-gray-500">{c.contact?.hours}</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 px-4 text-center text-sm">
        <p className="font-semibold text-white">{brand.name}</p>
        <p className="mt-1">{c.footer?.tagline}</p>
        <p className="mt-3">{brand.phone}</p>
        <p className="mt-4 text-xs text-gray-600">© {new Date().getFullYear()} {brand.name}. All rights reserved. · Powered by FieldAgent</p>
      </footer>
    </div>
  )
}
