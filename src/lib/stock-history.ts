import type { StockMovement } from './types'

export type StockMovementEntry = StockMovement & { productId: string }

/** Adjustments by the same person this close to the first one share a card. */
const ADJUSTMENT_WINDOW_MS = 60 * 60 * 1000

export interface StockHistoryGroup {
  key: string
  type: StockMovement['type']
  userName: string
  /** Oldest and newest instant in the group; equal except for adjustments. */
  startedAt: string
  createdAt: string
  /** Absent on adjustments and report exits. */
  orderNumber?: number
  /** Oldest first. */
  lines: StockMovementEntry[]
}

/**
 * One card per operation, newest first. Withdrawals and returns group by
 * order+kind+instant: the lines a single `StockService.move` call wrote share
 * all three. Adjustments are saved one product at a time, so they group by
 * person, within an hour counted from the group's first adjustment — counting
 * from the latest one would let a long session grow a card without end.
 */
export const groupStockHistory = (history: StockMovementEntry[]): StockHistoryGroup[] => {
  const groups: StockHistoryGroup[] = []
  const open = new Map<string, StockHistoryGroup>()

  for (const movement of [...history].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  )) {
    const adjustment = movement.type === 'adjustment'
    const key = adjustment
      ? `adjustment-${movement.userName}`
      : `${movement.orderRef}-${movement.type}-${movement.createdAt}`
    const current = open.get(key)
    const fits =
      current &&
      (!adjustment ||
        Date.parse(movement.createdAt) - Date.parse(current.startedAt) <=
          ADJUSTMENT_WINDOW_MS)

    if (current && fits) {
      current.lines.push(movement)
      current.createdAt = movement.createdAt
      continue
    }

    const group: StockHistoryGroup = {
      key: `${key}-${movement.createdAt}`,
      type: movement.type,
      userName: movement.userName,
      startedAt: movement.createdAt,
      createdAt: movement.createdAt,
      orderNumber: movement.orderNumber,
      lines: [movement],
    }
    open.set(key, group)
    groups.push(group)
  }

  return groups.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
