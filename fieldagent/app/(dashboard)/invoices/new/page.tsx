'use client'

import { useState } from 'react'
import { VoiceInput } from '@/components/VoiceInput'
import { OcrUpload } from '@/components/OcrUpload'

export default function NewInvoicePage() {
  const [voiceInput, setVoiceInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [invoiceData, setInvoiceData] = useState<Record<string, unknown> | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)

  const generateFromVoice = async () => {
    if (!voiceInput.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/agents/invoice-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: voiceInput, inputType: 'voice' }),
      })
      const data = await res.json()
      setInvoiceData(data.invoice)
    } finally {
      setLoading(false)
    }
  }

  const handleOcrResult = async (result: { data: Record<string, unknown>; raw_text: string }) => {
    setLoading(true)
    try {
      const res = await fetch('/api/agents/invoice-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: result.raw_text, inputType: 'receipt' }),
      })
      const data = await res.json()
      setInvoiceData(data.invoice)
    } finally {
      setLoading(false)
    }
  }

  const generatePDF = async () => {
    if (!invoiceData) return
    setGenerating(true)
    try {
      const res = await fetch('/api/agents/invoice-generator', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceData }),
      })
      const data = await res.json()
      setPdfUrl(data.pdf_url)
    } finally {
      setGenerating(false)
    }
  }

  const lineItems = invoiceData?.line_items as Array<{description: string; quantity: number; unit: string; unit_price: number; total: number}> | undefined

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">New Invoice</h1>
        <p className="mt-1 text-sm text-gray-500">Describe the job by voice, or scan a receipt — we&apos;ll build the invoice.</p>
      </div>

      {!invoiceData ? (
        <div className="grid gap-6 md:grid-cols-2 max-w-3xl">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-3 text-sm font-semibold text-gray-700">🎙️ Describe the job by voice</h2>
            <VoiceInput
              onTranscript={setVoiceInput}
              placeholder="e.g. Mowed and edged Mike Johnson's lawn at 123 Oak St. Took 1.5 hours. Charge $75."
            />
            <button onClick={generateFromVoice} disabled={loading || !voiceInput}
              className="mt-3 w-full rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">
              {loading ? 'Building invoice...' : 'Build Invoice'}
            </button>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-3 text-sm font-semibold text-gray-700">📷 Scan a receipt or job notes</h2>
            <OcrUpload
              label="Scan receipt"
              hint="Snap a photo of a materials receipt, handwritten job notes, or an existing invoice"
              onResult={handleOcrResult}
            />
            {loading && (
              <div className="mt-3 flex items-center justify-center gap-2 text-sm text-gray-500">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
                Building invoice...
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="max-w-2xl">
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Invoice Preview</h2>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">AI Generated</span>
            </div>

            {/* Customer */}
            <div className="mb-4 rounded-lg bg-gray-50 p-3 text-sm">
              <p className="font-medium text-gray-900">{String(invoiceData.customer && (invoiceData.customer as Record<string, unknown>).name || 'Customer')}</p>
              <p className="text-gray-500">{String(invoiceData.customer && (invoiceData.customer as Record<string, unknown>).address || '')}</p>
            </div>

            {/* Line Items */}
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="pb-2 text-left font-medium text-gray-500">Description</th>
                  <th className="pb-2 text-right font-medium text-gray-500">Total</th>
                </tr>
              </thead>
              <tbody>
                {lineItems?.map((item, i) => (
                  <tr key={i} className="border-b border-gray-100">
                    <td className="py-2 text-gray-700">{item.description}</td>
                    <td className="py-2 text-right text-gray-700">${item.total?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td className="pt-3 font-bold text-gray-900">Total</td>
                  <td className="pt-3 text-right font-bold text-gray-900">${Number(invoiceData.total || 0).toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>

            <div className="mt-6 flex gap-3">
              <button onClick={() => setInvoiceData(null)} className="flex-1 rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-600">
                Start Over
              </button>
              <button onClick={generatePDF} disabled={generating}
                className="flex-1 rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">
                {generating ? 'Generating PDF...' : 'Save & Download PDF'}
              </button>
            </div>

            {pdfUrl && (
              <a href={pdfUrl} target="_blank" rel="noopener noreferrer"
                className="mt-3 block text-center text-sm text-green-600 underline">
                Open PDF →
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
