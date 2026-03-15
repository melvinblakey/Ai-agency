import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase'
import { BrandProfile } from '@/types'
import Link from 'next/link'

async function getBrandProfile(clerkUserId: string): Promise<BrandProfile | null> {
  const supabase = createServiceClient()
  const { data } = await supabase
    .from('businesses')
    .select('*')
    .eq('clerk_user_id', clerkUserId)
    .single()
  return data
}

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '▦' },
  { href: '/crm', label: 'Customers', icon: '👥' },
  { href: '/jobs', label: 'Jobs', icon: '🔧' },
  { href: '/quotes', label: 'Quotes', icon: '📋' },
  { href: '/invoices', label: 'Invoices', icon: '💰' },
  { href: '/marketing/reviews', label: 'Reviews', icon: '⭐' },
  { href: '/marketing/social', label: 'Social Posts', icon: '📱' },
  { href: '/marketing/campaigns', label: 'Campaigns', icon: '📣' },
  { href: '/marketing/seo', label: 'Local SEO', icon: '🔍' },
  { href: '/website', label: 'My Website', icon: '🌐' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
]

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const brand = await getBrandProfile(userId)
  if (!brand && !isOnboardingPath()) redirect('/onboarding')

  const primaryColor = brand?.primary_color || '#16a34a'
  const logoUrl = brand?.logo_url
  const businessName = brand?.name || 'FieldAgent'

  return (
    <div
      style={{ '--brand-primary': primaryColor } as React.CSSProperties}
      className="flex min-h-screen bg-gray-50"
    >
      {/* Sidebar */}
      <aside className="flex w-60 flex-col border-r border-gray-200 bg-white">
        {/* Brand header */}
        <div className="flex h-16 items-center gap-3 border-b border-gray-200 px-4">
          {logoUrl ? (
            <img src={logoUrl} alt={businessName} className="h-8 w-auto object-contain" />
          ) : (
            <div
              className="flex h-8 w-8 items-center justify-center rounded-md text-sm font-bold text-white"
              style={{ backgroundColor: primaryColor }}
            >
              {businessName.charAt(0)}
            </div>
          )}
          <span className="truncate text-sm font-semibold text-gray-900">{businessName}</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="border-t border-gray-200 p-4">
          <p className="text-xs text-gray-400">Powered by FieldAgent AI</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}

function isOnboardingPath() {
  // Next.js server component — we redirect from onboarding itself if needed
  return false
}
