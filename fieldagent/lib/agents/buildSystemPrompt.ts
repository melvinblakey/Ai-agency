import { BrandProfile } from '@/types'

export function buildSystemPrompt(agentMd: string, brand: BrandProfile): string {
  return `${agentMd}

---

## This Business's Profile
Always use this context when generating content — every output should sound like it came from this specific business.

- **Business name**: ${brand.name}
- **Owner name**: ${brand.owner_name}
- **Phone**: ${brand.phone}
- **Services**: ${brand.services.join(', ')}
- **Service area**: ${brand.service_area}
- **Target customer**: ${brand.target_customer}
- **Tone of voice**: ${brand.tone}
- **Website**: ${brand.website || 'none yet'}
`
}
