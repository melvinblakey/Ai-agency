'use client'

import { useState, useRef } from 'react'

interface OcrResult {
  type: 'receipt' | 'invoice' | 'business-card' | 'unknown'
  data: Record<string, unknown>
  raw_text: string
}

interface OcrUploadProps {
  onResult: (result: OcrResult) => void
  label?: string
  hint?: string
}

export function OcrUpload({ onResult, label = 'Scan Document', hint = 'Snap a photo or upload — works with receipts, invoices, and business cards' }: OcrUploadProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const processImage = async (file: File) => {
    setIsProcessing(true)
    setError(null)

    const reader = new FileReader()
    reader.onload = async (e) => {
      const base64 = (e.target?.result as string).split(',')[1]
      setPreview(e.target?.result as string)

      try {
        const response = await fetch('/api/agents/ocr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64, mediaType: file.type }),
        })

        if (!response.ok) throw new Error('OCR processing failed')
        const result: OcrResult = await response.json()
        onResult(result)
      } catch (err) {
        setError('Could not read this image. Try a clearer photo.')
        console.error(err)
      } finally {
        setIsProcessing(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processImage(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) processImage(file)
  }

  return (
    <div className="space-y-2">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileRef.current?.click()}
        className="cursor-pointer rounded-lg border-2 border-dashed border-gray-300 p-6 text-center transition-colors hover:border-[var(--brand-primary,#16a34a)] hover:bg-green-50"
      >
        {preview ? (
          <img src={preview} alt="Uploaded document" className="mx-auto max-h-40 rounded object-cover" />
        ) : (
          <>
            <svg className="mx-auto h-10 w-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="mt-2 text-sm font-medium text-gray-700">{label}</p>
            <p className="mt-1 text-xs text-gray-500">{hint}</p>
          </>
        )}
        {isProcessing && (
          <div className="mt-2 flex items-center justify-center gap-2 text-sm text-gray-500">
            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Reading document...
          </div>
        )}
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
