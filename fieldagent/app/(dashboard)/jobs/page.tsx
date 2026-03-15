import { auth } from '@clerk/nextjs/server'
import { createServiceClient } from '@/lib/supabase'
import Link from 'next/link'
import { Job } from '@/types'

const STATUS_STYLES: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-700',
  'in-progress': 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  invoiced: 'bg-purple-100 text-purple-700',
}

async function getBusinessId(clerkUserId: string): Promise<string | null> {
  const supabase = createServiceClient()
  const { data } = await supabase.from('businesses').select('id').eq('clerk_user_id', clerkUserId).single()
  return data?.id || null
}

async function getJobs(businessId: string): Promise<Job[]> {
  const supabase = createServiceClient()
  const { data } = await supabase
    .from('jobs')
    .select('*, customer:customers(name, phone, address)')
    .eq('business_id', businessId)
    .order('scheduled_date', { ascending: false })
  return data || []
}

export default async function JobsPage() {
  const { userId } = await auth()
  const businessId = userId ? await getBusinessId(userId) : null
  const jobs = businessId ? await getJobs(businessId) : []

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jobs</h1>
          <p className="mt-1 text-sm text-gray-500">{jobs.length} job{jobs.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/jobs/new"
          className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700">
          + New Job
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 py-16 text-center">
          <p className="text-sm text-gray-500">No jobs yet.</p>
          <Link href="/jobs/new" className="mt-3 inline-block text-sm font-medium text-green-600 underline">
            Schedule your first job →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job.id} className="rounded-xl border border-gray-200 bg-white p-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[job.status] || 'bg-gray-100 text-gray-600'}`}>
                    {job.status}
                  </span>
                  <span className="text-xs text-gray-400">{job.scheduled_date ? new Date(job.scheduled_date).toLocaleDateString() : 'Unscheduled'}</span>
                </div>
                <p className="font-medium text-gray-900">{job.service_type}</p>
                {job.customer && (
                  <p className="text-sm text-gray-500">{(job.customer as {name: string}).name} · {(job.customer as {address: string}).address}</p>
                )}
              </div>
              {job.status === 'completed' && (
                <Link href={`/invoices/new?job=${job.id}`}
                  className="rounded-lg border border-green-200 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-100">
                  Create Invoice
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
