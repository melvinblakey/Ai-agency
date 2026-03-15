import { auth } from '@clerk/nextjs/server'
import { createServiceClient } from '@/lib/supabase'
import Link from 'next/link'
import { Customer } from '@/types'

async function getCustomers(businessId: string): Promise<Customer[]> {
  const supabase = createServiceClient()
  const { data } = await supabase
    .from('customers')
    .select('*')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
  return data || []
}

async function getBusinessId(clerkUserId: string): Promise<string | null> {
  const supabase = createServiceClient()
  const { data } = await supabase.from('businesses').select('id').eq('clerk_user_id', clerkUserId).single()
  return data?.id || null
}

export default async function CrmPage() {
  const { userId } = await auth()
  const businessId = userId ? await getBusinessId(userId) : null
  const customers = businessId ? await getCustomers(businessId) : []

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="mt-1 text-sm text-gray-500">{customers.length} customer{customers.length !== 1 ? 's' : ''} total</p>
        </div>
        <Link href="/crm/new"
          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700">
          + Add Customer
        </Link>
      </div>

      {customers.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 py-16 text-center">
          <p className="text-sm text-gray-500">No customers yet.</p>
          <Link href="/crm/new" className="mt-3 inline-block text-sm font-medium text-green-600 underline">
            Add your first customer →
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Phone</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Address</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Source</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Added</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{c.name}</td>
                  <td className="px-4 py-3 text-gray-600">{c.phone}</td>
                  <td className="px-4 py-3 text-gray-600">{c.address}</td>
                  <td className="px-4 py-3">
                    {c.source && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{c.source}</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-400">{new Date(c.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
