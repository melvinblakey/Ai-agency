'use client'

import { useState } from 'react'

const STAR_LABELS: Record<number, string> = {
  1: '1 star — Very negative',
  2: '2 stars — Negative',
  3: '3 stars — Mixed',
  4: '4 stars — Positive',
  5: '5 stars — Excellent',
}

export default function ReviewsPage() {
  const [reviewText, setReviewText] = useState('')
  const [rating, setRating] = useState(5)
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const generate = async () => {
    if (!reviewText.trim()) return
    setLoading(true)
    setOutput('')
    try {
      const res = await fetch('/api/agents/review-responder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewText, rating }),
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
        <h1 className="text-2xl font-bold text-gray-900">Review Responder</h1>
        <p className="mt-1 text-sm text-gray-500">Paste a Google or Yelp review — get a ready-to-post reply in your voice.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Star rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setRating(s)}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg text-lg transition-colors ${
                    rating >= s ? 'text-yellow-400' : 'text-gray-200'
                  }`}
                >
                  ★
                </button>
              ))}
              <span className="ml-2 self-center text-xs text-gray-500">{STAR_LABELS[rating]}</span>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Review text</label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={6}
              placeholder="Paste the customer's review here..."
              className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <button
            onClick={generate}
            disabled={loading || !reviewText.trim()}
            className="w-full rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Writing reply...' : 'Generate Reply'}
          </button>
        </div>

        {/* Output */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700">Your Reply</h2>
            {output && (
              <button onClick={copy} className="rounded-md bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200">
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            )}
          </div>
          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
            </div>
          ) : output ? (
            <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{output}</div>
          ) : (
            <div className="flex h-40 items-center justify-center text-sm text-gray-400">
              Your generated reply will appear here
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
