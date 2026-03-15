import fs from 'fs'
import path from 'path'

export function loadAgent(agentRelativePath: string): string {
  // Agents live in the parent directory (Ai-agency/service-business/)
  const agentPath = path.join(process.cwd(), '..', agentRelativePath)
  if (!fs.existsSync(agentPath)) {
    throw new Error(`Agent file not found: ${agentPath}`)
  }
  return fs.readFileSync(agentPath, 'utf-8')
}
