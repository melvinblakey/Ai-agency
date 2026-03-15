'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { VoiceInput } from '@/components/VoiceInput'

const SERVICES = [
  'Lawn care / landscaping',
  'Pressure washing / soft washing',
  'Plumbing',
  'HVAC (heating & cooling)',
  'Electrical',
  'Painting (interior / exterior)',
  'Roofing / gutters',
  'Handyman / general repair',
  'Pool service',
  'Tree service / arborist',
  'Pest control',
  'Cleaning services',
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    owner_name: '',
    phone: '',
    website: '',
    services: [] as string[],
    service_area: '',
    target_customer: 'residential',
    tone: 'friendly',
    primary_color: '#16a34a',
    biggest_pain_point: '',
  })

  const update = (field: string, value: unknown) =>
    setForm((f) => ({ ...f, [field]: value }))

  const toggleService = (service: string) => {
    setForm((f) => ({
      ...f,
      services: f.services.includes(service)
        ? f.services.filter((s) => s !== service)
        : [...f.services, service],
    }))
  }

  const submit = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/brand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-sm">
        {/* Progress */}
        <div className="mb-8 flex gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className="h-1.5 flex-1 rounded-full"
              style={{ backgroundColor: step >= s ? '#16a34a' : '#e5e7eb' }}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Let&apos;s get you set up</h1>
              <p className="mt-1 text-sm text-gray-500">Tell us about your business — takes about 2 minutes.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Business name</label>
              <input value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Johnson Lawn Care" className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Your first name</label>
              <input value={form.owner_name} onChange={(e) => update('owner_name', e.target.value)} placeholder="e.g. Mike" className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone number</label>
              <input value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="(555) 555-5555" type="tel" className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">City + service area</label>
              <input value={form.service_area} onChange={(e) => update('service_area', e.target.value)} placeholder="e.g. Austin, TX and surrounding suburbs" className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm" />
            </div>
            <button onClick={() => setStep(2)} className="w-full rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700">
              Continue →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">What services do you offer?</h2>
              <p className="mt-1 text-sm text-gray-500">Select everything that applies.</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SERVICES.map((s) => (
                <button
                  key={s}
                  onClick={() => toggleService(s)}
                  className={`rounded-lg border p-2.5 text-left text-xs font-medium transition-colors ${
                    form.services.includes(s)
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Who do you mainly serve?</label>
              <div className="mt-2 flex gap-3">
                {['residential', 'commercial', 'both'].map((t) => (
                  <button
                    key={t}
                    onClick={() => update('target_customer', t)}
                    className={`flex-1 rounded-lg border py-2 text-xs font-medium capitalize transition-colors ${
                      form.target_customer === t ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-600'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-600">← Back</button>
              <button onClick={() => setStep(3)} className="flex-1 rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700">Continue →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Almost done!</h2>
              <p className="mt-1 text-sm text-gray-500">A couple more things to personalize everything.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">What&apos;s your communication style?</label>
              <div className="mt-2 flex gap-3">
                {[
                  { value: 'professional', label: 'Professional', desc: 'Formal & expert' },
                  { value: 'friendly', label: 'Friendly', desc: 'Warm & approachable' },
                  { value: 'casual', label: 'Casual', desc: 'Laid-back & real' },
                ].map((t) => (
                  <button
                    key={t.value}
                    onClick={() => update('tone', t.value)}
                    className={`flex-1 rounded-lg border p-2.5 text-left transition-colors ${
                      form.tone === t.value ? 'border-green-500 bg-green-50' : 'border-gray-200'
                    }`}
                  >
                    <p className="text-xs font-semibold text-gray-800">{t.label}</p>
                    <p className="text-xs text-gray-500">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Brand color</label>
              <div className="mt-1 flex items-center gap-3">
                <input type="color" value={form.primary_color} onChange={(e) => update('primary_color', e.target.value)} className="h-10 w-16 cursor-pointer rounded border border-gray-300" />
                <span className="text-sm text-gray-500">{form.primary_color}</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">What&apos;s your biggest business challenge? <span className="font-normal text-gray-400">(speak or type)</span></label>
              <VoiceInput
                onTranscript={(text) => update('biggest_pain_point', text)}
                placeholder="e.g. I need more consistent customers, reviews are hurting me, I lose track of quotes..."
                className="mt-1"
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-600">← Back</button>
              <button onClick={submit} disabled={loading} className="flex-1 rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60">
                {loading ? 'Setting up...' : 'Launch FieldAgent 🚀'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
