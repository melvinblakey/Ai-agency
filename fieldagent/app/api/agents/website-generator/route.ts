import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { anthropic } from '@/lib/anthropic'
import { createServiceClient } from '@/lib/supabase'
import { loadAgent } from '@/lib/agents/loadAgent'
import { buildSystemPrompt } from '@/lib/agents/buildSystemPrompt'
import { BrandProfile } from '@/types'

async function getBrand(clerkUserId: string): Promise<BrandProfile | null> {
  const supabase = createServiceClient()
  const { data } = await supabase.from('businesses').select('*').eq('clerk_user_id', clerkUserId).single()
  return data
}

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const brand = await getBrand(userId)
  if (!brand) return NextResponse.json({ error: 'Brand profile not found' }, { status: 404 })

  const agentMd = loadAgent('service-business/service-website-generator.md')
  const systemPrompt = buildSystemPrompt(agentMd, brand)

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{
      role: 'user',
      content: 'Generate complete website content JSON for this business. Return only valid JSON, no markdown.',
    }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}'

  try {
    const content = JSON.parse(text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim())

    // Save to DB
    const supabase = createServiceClient()
    await supabase.from('website_content').upsert({
      business_id: brand.id,
      ...content,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'business_id' })

    return NextResponse.json({ content })
  } catch {
    return NextResponse.json({ error: 'Failed to parse website content', raw: text }, { status: 500 })
  }
}
