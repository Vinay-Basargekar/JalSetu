import { ArrowUpRight } from 'lucide-react'
import type { Source } from './data'

export function ExternalLink({ source, children }: { source: Source; children: string }) {
  return <a className="text-link" href={source.url}>{children}<ArrowUpRight size={14} aria-hidden="true" /></a>
}
