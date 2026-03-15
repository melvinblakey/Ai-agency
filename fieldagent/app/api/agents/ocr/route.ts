import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { anthropic } from '@/lib/anthropic'

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { image, mediaType } = await req.json()

  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  const safeMediaType = validTypes.includes(mediaType) ? mediaType : 'image/jpeg'

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: safeMediaType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
            data: image,
          },
        },
        {
          type: 'text',
          text: `Analyze this image and extract all relevant information.

Determine if this is:
- A receipt (list of purchased items with prices)
- An invoice (formal billing document)
- A business card (contact information)
- A handwritten note (job notes, estimates)
- Unknown

Return a JSON object with this structure:
{
  "type": "receipt|invoice|business-card|handwritten-note|unknown",
  "data": {
    // For receipt/invoice: { items: [{name, qty, price}], total, vendor, date }
    // For business-card: { name, company, phone, email, address, website }
    // For handwritten-note: { text, line_items: [{description, amount}], total }
  },
  "raw_text": "all text extracted verbatim"
}

Return only valid JSON, no markdown.`,
        },
      ],
    }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}'

  try {
    const result = JSON.parse(text)
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ type: 'unknown', data: {}, raw_text: text })
  }
}
