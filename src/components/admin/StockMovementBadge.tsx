import { Badge } from '@/components/ui/Feedback'
import type { StockMovement } from '@/lib/types'

const KINDS = {
  withdrawal: { label: 'Retirada', tone: 'warning' },
  return: { label: 'Devolução', tone: 'positive' },
  adjustment: { label: 'Ajuste', tone: 'neutral' },
  output: { label: 'Saída', tone: 'terra' },
} as const

export function StockMovementBadge({ type }: { type: StockMovement['type'] }) {
  return <Badge tone={KINDS[type].tone}>{KINDS[type].label}</Badge>
}

/** "−3" / "+3". Adjustments store a signed quantity; the others imply the sign. */
export const formatStockChange = ({
  type,
  quantity,
}: Pick<StockMovement, 'type' | 'quantity'>) => {
  const change = type === 'withdrawal' || type === 'output' ? -quantity : quantity
  return change < 0 ? `−${-change}` : `+${change}`
}
