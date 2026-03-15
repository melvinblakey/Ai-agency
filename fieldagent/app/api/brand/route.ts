import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase'

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
}

// GET: Return current brand profile
export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createServiceClient()
  const { data: brand } = await supabase.from('businesses').select('*').eq('clerk_user_id', userId).single()

  if (!brand) return NextResponse.json({})

  const { data: website_content } = await supabase
    .from('website_content')
    .select('*')
    .eq('business_id', brand.id)
    .single()

  return NextResponse.json({ ...brand, website_content })
}

// POST: Create or update brand profile (onboarding)
export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const supabase = createServiceClient()

  // Check if exists
  const { data: existing } = await supabase.from('businesses').select('id').eq('clerk_user_id', userId).single()

  const slug = generateSlug(body.name || 'my-business')

  if (existing) {
    await supabase.from('businesses').update({ ...body, slug }).eq('clerk_user_id', userId)
  } else {
    await supabase.from('businesses').insert({ ...body, clerk_user_id: userId, slug })
  }

  return NextResponse.json({ success: true })
}
