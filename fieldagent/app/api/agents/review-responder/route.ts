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

  const { reviewText, rating } = await req.json()

  const agentMd = loadAgent('service-business/service-review-responder.md')
  const systemPrompt = buildSystemPrompt(agentMd, brand)

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    system: systemPrompt,
    messages: [{
      role: 'user',
      content: `Star rating: ${rating}/5\nReview: "${reviewText}"\n\nWrite a reply to this review.`,
    }],
  })

  const output = message.content[0].type === 'text' ? message.content[0].text : ''

  // Save to history
  const supabase = createServiceClient()
  await supabase.from('generated_content').insert({
    business_id: brand.id,
    module: 'review-responder',
    input: { reviewText, rating },
    output,
  })

  return NextResponse.json({ output })
}
