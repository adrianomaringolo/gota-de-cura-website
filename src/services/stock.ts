import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  where,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Order, ProductItem, StockLine, StockMovement } from '@/lib/types'
import { UsersService } from './users'

const productsRef = collection(db, 'products')
const ordersRef = collection(db, 'orders')
const movementsRef = (productId: string) =>
  collection(db, 'products', productId, 'stockMovements')

export type StockKind = Extract<StockMovement['type'], 'withdrawal' | 'return'>

const describe = (kind: StockKind, lines: StockLine[]) =>
  `${kind === 'withdrawal' ? 'Retirada de produtos do estoque' : 'Devolução de produtos ao estoque'}: ${lines
    .map((line) => `${line.quantity}× ${line.name}`)
    .join(', ')}`

/** Adds `delta` to the line with the same id, dropping lines that reach zero. */
const mergeOutstanding = (current: StockLine[], lines: StockLine[], sign: 1 | -1) => {
  const next = new Map(current.map((line) => [line.id, { ...line }]))
  for (const line of lines) {
    const found = next.get(line.id)
    const quantity = (found?.quantity ?? 0) + sign * line.quantity
    if (quantity > 0) next.set(line.id, { id: line.id, name: line.name, quantity })
    else next.delete(line.id)
  }
  return [...next.values()]
}

export const StockService = {
  /** Current stock per product id (missing products are left out). */
  async getStock(ids: string[]): Promise<Record<string, number>> {
    const entries = await Promise.all(
      ids.map(async (id) => {
        const snap = await getDoc(doc(productsRef, id))
        return snap.exists() ? ([id, Number(snap.data().amount) || 0] as const) : null
      }),
    )
    return Object.fromEntries(entries.filter((entry) => entry !== null))
  },

  async getHistory(productId: string): Promise<StockMovement[]> {
    const snapshot = await getDocs(
      query(movementsRef(productId), orderBy('createdAt', 'desc')),
    )
    return snapshot.docs.map((entry) => ({
      ...(entry.data() as StockMovement),
      id: entry.id,
    }))
  },

  /** Every product's movements since `since`, newest first, for the "Histórico" tab. */
  async getAllHistory(
    since: Date,
    count = 500,
  ): Promise<(StockMovement & { productId: string })[]> {
    const snapshot = await getDocs(
      query(
        collectionGroup(db, 'stockMovements'),
        where('createdAt', '>=', since.toISOString()),
        orderBy('createdAt', 'desc'),
        limit(count),
      ),
    )
    return snapshot.docs.map((entry) => ({
      ...(entry.data() as StockMovement),
      id: entry.id,
      productId: entry.ref.parent.parent?.id ?? '',
    }))
  },

  /**
   * Saves a product from the stock screen. When the quantity differs from the
   * stored one, an adjustment goes into the product's history in the same
   * transaction.
   */
  async saveProduct(product: ProductItem): Promise<void> {
    const userName = UsersService.getStoredUser()?.name ?? '—'

    await runTransaction(db, async (tx) => {
      const productRef = doc(productsRef, product.id)
      const snap = await tx.get(productRef)
      const before = Number(snap.data()?.amount) || 0
      const after = Number(product.amount) || 0

      tx.set(productRef, { ...product })
      if (!snap.exists() || before === after) return
      tx.set(doc(movementsRef(product.id)), {
        type: 'adjustment',
        quantity: after - before,
        balanceAfter: after,
        userName,
        createdAt: new Date().toISOString(),
      } satisfies Omit<StockMovement, 'id'>)
    })
  },

  /**
   * Takes the products of an imported exit report out of stock. One transaction
   * and one timestamp, so the report shows as a single card in the history.
   */
  async registerOutput(lines: Omit<StockLine, 'name'>[]): Promise<void> {
    // A product listed twice in the report leaves stock once, with the total.
    const totals = new Map<string, number>()
    for (const { id, quantity } of lines) {
      if (quantity > 0) totals.set(id, (totals.get(id) ?? 0) + quantity)
    }
    if (totals.size === 0) throw new Error('Nenhum produto informado')

    const userName = UsersService.getStoredUser()?.name ?? '—'
    const now = new Date().toISOString()

    await runTransaction(db, async (tx) => {
      const entries = [...totals]
      const snaps = await Promise.all(entries.map(([id]) => tx.get(doc(productsRef, id))))

      entries.forEach(([id, quantity], index) => {
        const snap = snaps[index]
        if (!snap.exists()) throw new Error(`Produto não encontrado: ${id}`)
        const balance = Math.max(0, (Number(snap.data().amount) || 0) - quantity)

        tx.update(snap.ref, { amount: balance })
        tx.set(doc(movementsRef(id)), {
          type: 'output',
          quantity,
          balanceAfter: balance,
          userName,
          createdAt: now,
        } satisfies Omit<StockMovement, 'id'>)
      })
    })
  },

  /**
   * Takes products out of (or puts them back into) stock for an order. Stock,
   * each product's history and the order's own record change in one
   * transaction, so they can never disagree.
   */
  async move(order: Order, kind: StockKind, lines: StockLine[]): Promise<void> {
    const wanted = lines.filter((line) => line.quantity > 0)
    if (wanted.length === 0) throw new Error('Nenhum produto informado')

    const user = UsersService.getStoredUser()
    const userName = user?.name ?? '—'
    const now = new Date().toISOString()

    await runTransaction(db, async (tx) => {
      const orderRef = doc(ordersRef, order.id)
      const orderSnap = await tx.get(orderRef)
      if (!orderSnap.exists()) throw new Error('Pedido não encontrado')
      const current = orderSnap.data() as Order
      const outstanding = current.stockWithdrawn ?? []

      if (kind === 'return') {
        for (const line of wanted) {
          const taken = outstanding.find((entry) => entry.id === line.id)?.quantity ?? 0
          if (line.quantity > taken) {
            throw new Error(`${line.name}: só ${taken} retirado(s) neste pedido`)
          }
        }
      }

      const productSnaps = await Promise.all(
        wanted.map((line) => tx.get(doc(productsRef, line.id))),
      )

      const sign = kind === 'withdrawal' ? -1 : 1
      wanted.forEach((line, index) => {
        const snap = productSnaps[index]
        if (!snap.exists()) throw new Error(`Produto não encontrado: ${line.name}`)
        const stock = Number(snap.data().amount) || 0
        const balance = Math.max(0, stock + sign * line.quantity)

        tx.update(snap.ref, { amount: balance })
        tx.set(doc(movementsRef(line.id)), {
          type: kind,
          quantity: line.quantity,
          balanceAfter: balance,
          userName,
          createdAt: now,
          orderNumber: order.orderId,
          orderRef: order.id,
        } satisfies Omit<StockMovement, 'id'>)
      })

      tx.update(orderRef, {
        stockWithdrawn: mergeOutstanding(
          outstanding,
          wanted,
          kind === 'withdrawal' ? 1 : -1,
        ),
        updatedAt: now,
        comments: [
          ...(current.comments ?? []),
          { userName, comment: describe(kind, wanted), createdAt: now },
        ],
      })
    })
  },
}
