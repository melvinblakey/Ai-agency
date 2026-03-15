'use client'

import { useState } from 'react'
import { OcrUpload } from '@/components/OcrUpload'

const PLATFORMS = ['Facebook', 'Instagram', 'Nextdoor']
const CONTENT_TYPES = ['Before & After', 'Job Spotlight', 'Educational Tip', 'Seasonal Promo']

export default function SocialPage() {
  const [jobType, setJobType] = useState('')
  const [platform, setPlatform] = useState('Facebook')
  const [contentType, setContentType] = useState('Before & After')
  const [photoDesc, setPhotoDesc] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const generate = async () => {
    setLoading(true)
    setOutput('')
    try {
      const res = await fetch('/api/agents/content-creator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobType, platform, contentType, photoDesc }),
      })
      const data = await res.json()
      setOutput(data.output)
    } finally {
      setLoading(false)
    }
  }

  const copy = async () => {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Social Post Creator</h1>
        <p className="mt-1 text-sm text-gray-500">Generate ready-to-post content for your social media accounts.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Platform</label>
            <div className="flex gap-2">
              {PLATFORMS.map((p) => (
                <button key={p} onClick={() => setPlatform(p)}
                  className={`flex-1 rounded-lg border py-2 text-xs font-medium transition-colors ${platform === p ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-600'}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Post type</label>
            <div className="grid grid-cols-2 gap-2">
              {CONTENT_TYPES.map((t) => (
                <button key={t} onClick={() => setContentType(t)}
                  className={`rounded-lg border py-2 text-xs font-medium transition-colors ${contentType === t ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-600'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service / job type</label>
            <input value={jobType} onChange={(e) => setJobType(e.target.value)}
              placeholder="e.g. pressure washed a driveway and back patio"
              className="w-full rounded-lg border border-gray-300 p-2.5 text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Photo description <span className="text-gray-400 font-normal">(or scan a photo)</span></label>
            <OcrUpload
              label="Scan job photo"
              hint="Upload a before/after photo — AI will describe it"
              onResult={(result) => setPhotoDesc(result.raw_text)}
            />
            {!photoDesc && (
              <input value={photoDesc} onChange={(e) => setPhotoDesc(e.target.value)}
                placeholder="Or describe the photo manually..."
                className="mt-2 w-full rounded-lg border border-gray-300 p-2.5 text-sm" />
            )}
          </div>

          <button onClick={generate} disabled={loading || !jobType}
            className="w-full rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">
            {loading ? 'Creating post...' : 'Generate Post'}
          </button>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700">Your Post</h2>
            {output && (
              <button onClick={copy} className="rounded-md bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200">
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            )}
          </div>
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
            </div>
          ) : output ? (
            <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{output}</div>
          ) : (
            <div className="flex h-48 items-center justify-center text-sm text-gray-400">Your post will appear here</div>
          )}
        </div>
      </div>
    </div>
  )
}
