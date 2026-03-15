'use client'

import { useState, useEffect } from 'react'

interface WebsiteContent {
  hero?: { headline: string; subheadline: string; primary_cta_phone: string }
  services?: Array<{ name: string; description: string }>
  about?: { headline: string; body: string }
  faq?: Array<{ question: string; answer: string }>
  seo?: { page_title: string; meta_description: string }
}

export default function WebsitePage() {
  const [content, setContent] = useState<WebsiteContent | null>(null)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [slug, setSlug] = useState('')

  useEffect(() => {
    fetch('/api/brand').then(r => r.json()).then(d => {
      setSlug(d.slug || '')
      if (d.website_content) setContent(d.website_content)
    })
  }, [])

  const generate = async () => {
    setGenerating(true)
    try {
      const res = await fetch('/api/agents/website-generator', { method: 'POST' })
      const data = await res.json()
      setContent(data.content)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Website</h1>
          {slug && (
            <a href={`/site/${slug}`} target="_blank" rel="noopener noreferrer"
              className="mt-1 text-sm text-green-600 underline">
              {slug}.fieldagent.app →
            </a>
          )}
        </div>
        <button onClick={generate} disabled={generating}
          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">
          {generating ? 'Generating...' : content ? 'Regenerate' : '✨ Build My Website'}
        </button>
      </div>

      {generating ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-gray-500">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
          <p className="text-sm">Building your website with AI...</p>
          <p className="text-xs text-gray-400">This takes about 10 seconds</p>
        </div>
      ) : content ? (
        <div className="max-w-4xl space-y-6">
          {/* SEO */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-gray-700">SEO</h2>
            <p className="text-sm font-medium text-gray-900">{content.seo?.page_title}</p>
            <p className="mt-1 text-sm text-gray-500">{content.seo?.meta_description}</p>
          </div>

          {/* Hero */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-gray-700">Hero Section</h2>
            <h3 className="text-xl font-bold text-gray-900">{content.hero?.headline}</h3>
            <p className="mt-1 text-sm text-gray-600">{content.hero?.subheadline}</p>
            <div className="mt-3 inline-block rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white">
              Call {content.hero?.primary_cta_phone}
            </div>
          </div>

          {/* Services */}
          {content.services && (
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="mb-3 text-sm font-semibold text-gray-700">Services</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {content.services.map((s, i) => (
                  <div key={i} className="rounded-lg bg-gray-50 p-3">
                    <p className="text-sm font-semibold text-gray-900">{s.name}</p>
                    <p className="mt-1 text-xs text-gray-600">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* About */}
          {content.about && (
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="mb-1 text-sm font-semibold text-gray-700">About Section</h2>
              <h3 className="text-base font-bold text-gray-900">{content.about.headline}</h3>
              <p className="mt-1 text-sm text-gray-600">{content.about.body}</p>
            </div>
          )}

          {/* FAQ */}
          {content.faq && (
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="mb-3 text-sm font-semibold text-gray-700">FAQ</h2>
              <div className="space-y-3">
                {content.faq.map((f, i) => (
                  <div key={i} className="rounded-lg bg-gray-50 p-3">
                    <p className="text-sm font-semibold text-gray-900">{f.question}</p>
                    <p className="mt-1 text-xs text-gray-600">{f.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border-2 border-dashed border-gray-200 py-20 text-center">
          <p className="text-2xl mb-3">🌐</p>
          <p className="text-sm font-medium text-gray-700">You don&apos;t have a website yet</p>
          <p className="mt-1 text-sm text-gray-500">Click &quot;Build My Website&quot; — AI will create one from your business profile in seconds.</p>
        </div>
      )}
    </div>
  )
}
