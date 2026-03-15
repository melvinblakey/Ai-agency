import { auth } from '@clerk/nextjs/server'
import { createServiceClient } from '@/lib/supabase'
import Link from 'next/link'
import { BrandProfile } from '@/types'

async function getBrand(clerkUserId: string): Promise<BrandProfile | null> {
  const supabase = createServiceClient()
  const { data } = await supabase.from('businesses').select('*').eq('clerk_user_id', clerkUserId).single()
  return data
}

async function getStats(businessId: string) {
  const supabase = createServiceClient()
  const [{ count: customers }, { count: jobs }, { count: invoices }] = await Promise.all([
    supabase.from('customers').select('*', { count: 'exact', head: true }).eq('business_id', businessId),
    supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('business_id', businessId),
    supabase.from('invoices').select('*', { count: 'exact', head: true }).eq('business_id', businessId).eq('status', 'unpaid'),
  ])
  return { customers: customers || 0, jobs: jobs || 0, unpaidInvoices: invoices || 0 }
}

const quickActions = [
  { href: '/marketing/reviews', label: 'Reply to a Review', icon: '⭐', desc: 'Paste a Google review → get a perfect reply' },
  { href: '/marketing/social', label: 'Create a Social Post', icon: '📱', desc: 'Before/after, job spotlight, or seasonal promo' },
  { href: '/invoices/new', label: 'New Invoice', icon: '💰', desc: 'Speak or scan a receipt to build an invoice' },
  { href: '/website', label: 'Build My Website', icon: '🌐', desc: 'AI generates your site in under 30 seconds' },
]

export default async function DashboardPage() {
  const { userId } = await auth()
  const brand = userId ? await getBrand(userId) : null
  const stats = brand ? await getStats(brand.id) : { customers: 0, jobs: 0, unpaidInvoices: 0 }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Good {getTimeOfDay()}, {brand?.owner_name || 'there'} 👋
        </h1>
        <p className="mt-1 text-sm text-gray-500">Here&apos;s what&apos;s happening with {brand?.name || 'your business'}.</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-medium text-gray-500">Customers</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{stats.customers}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-medium text-gray-500">Total Jobs</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{stats.jobs}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-xs font-medium text-gray-500">Unpaid Invoices</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{stats.unpaidInvoices}</p>
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="mb-4 text-sm font-semibold text-gray-700">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md"
            >
              <div className="text-2xl mb-2">{action.icon}</div>
              <p className="text-sm font-semibold text-gray-900">{action.label}</p>
              <p className="mt-1 text-xs text-gray-500">{action.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function getTimeOfDay() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
