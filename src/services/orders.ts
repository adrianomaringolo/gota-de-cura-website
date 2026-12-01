import {
  addDoc,
  collection,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  doc,
  where,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { ORDER_STATUS, orderStatusLabel } from '@/lib/constants'
import { toAmount } from '@/lib/format'
import { localizedPath } from '@/lib/i18n'
import { describeChanges, type ItemChange } from '@/lib/order-edit'
import { describeDeliveryChange } from '@/lib/orders-delivery'
import { cartLineName } from '@/lib/products'
import { SITE } from '@/lib/site'
import type {
  Cart,
  CartItem,
  ContactInfo,
  DeliveryInfo,
  Coupon,
  Order,
  OrderAssignee,
  OrderComment,
} from '@/lib/types'
import { EmailSender } from './email'
import { MailListsService } from './maillist'
import { UsersService } from './users'

const ordersRef = collection(db, 'orders')

/**
 * Orders placed before product prices were normalised recorded `price` as a
 * string. The totals happened to survive because `*` coerces, but the unit
 * price rendered as R$ 0,00 — so the stored line items are normalised on read
 * too. Values only change type here, never magnitude.
 */
const toOrder = (id: string, data: Record<string, unknown>): Order => {
  const order = { id, ...data } as Order

  return {
    ...order,
    items: order.items?.map((item) => ({
      ...item,
      price: toAmount(item.price),
      amount: toAmount(item.amount),
    })),
    ...(order.shippingCost !== undefined
      ? { shippingCost: toAmount(order.shippingCost) }
      : {}),
    ...(order.coupon
      ? { coupon: { ...order.coupon, discount: toAmount(order.coupon.discount) } }
      : {}),
  }
}

export const orderTotal = (items: CartItem[]): number =>
  items.reduce((total, item) => total + item.price * (item.amount || 0), 0)

export const couponDiscount = (
  total: number,
  coupon?: { discount: number; discountType: 'percentage' | 'fixed' } | '' | null,
): number => {
  if (!coupon || !coupon.discount) return 0
  return coupon.discountType === 'fixed'
    ? coupon.discount
    : (total * coupon.discount) / 100
}

/** What the customer pays: products, minus the coupon, plus the shipping fee. */
export const orderGrandTotal = (order: Order): number => {
  const subtotal = orderTotal(order.items ?? [])
  return subtotal - couponDiscount(subtotal, order.coupon) + (order.shippingCost || 0)
}

/**
 * The customer-facing tracking link uses the Firestore document id, not the
 * sequential `orderId` shown in admin — the doc id is unguessable, so sharing
 * it does not let anyone browse other people's orders.
 */
export const publicOrderUrl = (orderRef: string, locale = 'pt-BR'): string =>
  `${SITE.url}${localizedPath(`/pedidos/${orderRef}`, locale)}`

/**
 * Next order number: the highest existing one + 1, read with a single-document
 * query. A customer's order must never fail over this lookup, so when it errors
 * or comes back empty we use a random six-digit number (easy to spot) and the
 * team renumbers that order by hand afterwards.
 */
const nextOrderNumber = async (): Promise<number> => {
  try {
    const snapshot = await getDocs(query(ordersRef, orderBy('orderId', 'desc'), limit(1)))
    const last = Number(snapshot.docs[0]?.data().orderId)
    if (Number.isFinite(last)) return last + 1
  } catch (error) {
    console.error('Falha ao descobrir o próximo número de pedido', error)
  }
  return 100000 + Math.floor(Math.random() * 900000)
}

export const OrdersService = {
  async getOrders(statusToFilter = ''): Promise<Order[]> {
    const snapshot = await getDocs(
      statusToFilter
        ? query(ordersRef, orderBy('orderId'), where('status', '==', statusToFilter))
        : query(ordersRef, orderBy('orderId')),
    )
    return snapshot.docs.map((entry) => toOrder(entry.id, entry.data()))
  },

  /** The `count` most recent orders, newest first — enough for dashboard KPIs without reading the whole collection. */
  async getRecentOrders(count: number): Promise<Order[]> {
    const snapshot = await getDocs(
      query(ordersRef, orderBy('orderId', 'desc'), limit(count)),
    )
    return snapshot.docs.map((entry) => toOrder(entry.id, entry.data()))
  },

  async getOrderById(orderId: number | string): Promise<Order> {
    const snapshot = await getDocs(
      query(ordersRef, where('orderId', '==', Number(orderId))),
    )
    if (snapshot.empty) throw new Error('Pedido não encontrado')
    const first = snapshot.docs[0]
    return toOrder(first.id, first.data())
  },

  /** Looks an order up by its Firestore document id, the token in the public tracking link. */
  async getPublicOrder(orderRef: string): Promise<Order> {
    const snapshot = await getDoc(doc(ordersRef, orderRef))
    if (!snapshot.exists()) throw new Error('Pedido não encontrado')
    return toOrder(snapshot.id, snapshot.data())
  },

  async saveOrder(
    cart: Cart,
    contactInfo: ContactInfo,
    delivery: DeliveryInfo,
    coupon?: Coupon,
    locale = 'pt-BR',
  ): Promise<{ orderNumber: number; orderRef: string }> {
    const orderNumber = await nextOrderNumber()
    const items = cart.items
      .filter((item) => item.amount)
      .map((item) => {
        // The team reads `name` in Portuguese; the customer's own wording rides along.
        const localizedName = cartLineName(item, locale)
        return {
          id: item.id,
          amount: item.amount,
          name: item.name,
          price: item.price,
          type: item.type,
          ...(localizedName !== item.name && { localizedName }),
        }
      })

    const docRef = await addDoc(ordersRef, {
      items,
      orderId: orderNumber,
      coupon: coupon
        ? {
            number: coupon.code,
            discount: coupon.discount,
            discountType: coupon.discountType,
          }
        : '',
      contactInfo,
      delivery,
      status: ORDER_STATUS.EM_ESPERA,
      createdAt: new Date().toISOString(),
      locale,
    })

    const orderUrl = publicOrderUrl(docRef.id, locale)

    // Best effort: a failed notification must not lose a confirmed order.
    try {
      const { orders: teamList } = await MailListsService.get()
      if (teamList.length === 0) {
        console.warn('Lista de e-mails de pedidos vazia: equipe não notificada')
      } else {
        await EmailSender.sendNewOrderEmail(
          orderNumber,
          contactInfo.name,
          items,
          teamList,
          locale,
        )
      }
    } catch (error) {
      console.error('Falha ao notificar a equipe sobre o novo pedido', error)
    }

    if (contactInfo.email) {
      try {
        await EmailSender.sendOrderConfirmationEmail(
          orderNumber,
          contactInfo,
          items,
          orderUrl,
          locale,
        )
      } catch (error) {
        console.error('Falha ao enviar e-mail de confirmação ao cliente', error)
      }
    }

    return { orderNumber, orderRef: docRef.id }
  },

  /**
   * A new order identical to `order` (customer, items, delivery, coupon,
   * shipping) but back at "Em espera". No notification e-mail goes out, and
   * the history, comments, assignee and stock movements are not carried over.
   */
  async duplicateOrder(order: Order): Promise<{ orderNumber: number; orderRef: string }> {
    const orderNumber = await nextOrderNumber()
    const user = UsersService.getStoredUser()
    const now = new Date().toISOString()

    const docRef = await addDoc(ordersRef, {
      items: order.items,
      orderId: orderNumber,
      coupon: order.coupon ?? '',
      contactInfo: order.contactInfo,
      ...(order.delivery && { delivery: order.delivery }),
      status: ORDER_STATUS.EM_ESPERA,
      createdAt: now,
      locale: order.locale ?? 'pt-BR',
      ...(order.shippingCost && { shippingCost: order.shippingCost }),
      ...(order.shippingNotes && { shippingNotes: order.shippingNotes }),
      comments: [
        {
          userName: user?.name ?? '—',
          comment: `Pedido criado como cópia do pedido #${order.orderId}`,
          createdAt: now,
        },
      ],
    })

    return { orderNumber, orderRef: docRef.id }
  },

  async editOrderStatus(
    order: Order,
    newStatus: string,
    options?: { comment?: string; notifyCustomer?: boolean; trackingUrl?: string },
  ): Promise<void> {
    const user = UsersService.getStoredUser()
    const userName = user?.name ?? '—'
    const comment = options?.comment
    const trackingUrl = options?.trackingUrl?.trim() || undefined
    const willNotify = Boolean(options?.notifyCustomer && order.contactInfo.email)

    // Logged only once the e-mail actually goes out, so the comment trail
    // never claims a notification that failed to send.
    const newComments: OrderComment[] = []

    if (willNotify) {
      const label = orderStatusLabel(newStatus)
      const customerLocale = order.locale ?? 'pt-BR'

      // Best effort: a failed notification must not lose the status change.
      try {
        await EmailSender.sendOrderStatusUpdateEmail(
          order.orderId,
          order.contactInfo,
          orderStatusLabel(newStatus, customerLocale),
          comment,
          publicOrderUrl(order.id, customerLocale),
          customerLocale,
          trackingUrl,
        )
        newComments.push({
          userName,
          comment: `📧 E-mail enviado ao cliente avisando a mudança de status para "${label}".${
            comment ? `\n\nMensagem: ${comment}` : ''
          }${trackingUrl ? `\n\nRastreio: ${trackingUrl}` : ''}`,
          createdAt: new Date().toISOString(),
        })
      } catch (error) {
        console.error('Falha ao notificar o cliente sobre a mudança de status', error)
      }
    }

    await updateDoc(doc(ordersRef, order.id), {
      updatedAt: new Date().toISOString(),
      status: newStatus,
      ...(trackingUrl ? { trackingUrl } : {}),
      statusLogs: [
        ...(order.statusLogs || []),
        {
          userName,
          oldStatus: order.status || '',
          newStatus,
          updatedAt: new Date().toISOString(),
        },
      ],
      ...(newComments.length
        ? { comments: [...(order.comments || []), ...newComments] }
        : {}),
    })
  },

  /** `null` records an explicit "Sem responsável". */
  async assignOrder(order: Order, assignee: OrderAssignee | null): Promise<void> {
    await updateDoc(doc(ordersRef, order.id), {
      assignee,
      updatedAt: new Date().toISOString(),
    })
  },

  /**
   * Replaces the customer's contact details and records, in the comments, what
   * changed — the same trail item and delivery edits leave.
   */
  async updateContact(order: Order, contact: ContactInfo): Promise<void> {
    const user = UsersService.getStoredUser()
    const before = order.contactInfo
    const channel = (value?: string) =>
      value === 'email' ? 'e-mail' : value === 'whatsapp' ? 'WhatsApp' : 'não informado'
    const fields: [string, string, string][] = [
      ['Nome', before.name, contact.name],
      ['Celular', before.phone, contact.phone],
      ['E-mail', before.email ?? '', contact.email ?? ''],
      [
        'Prefere contato por',
        channel(before.preferredContact),
        channel(contact.preferredContact),
      ],
      ['Observações', before.observations ?? '', contact.observations ?? ''],
    ]
    const changes = fields
      .filter(([, from, to]) => from !== to)
      .map(([label, from, to]) => `${label}: ${from || '—'} → ${to || '—'}`)
    if (changes.length === 0) return

    await updateDoc(doc(ordersRef, order.id), {
      contactInfo: contact,
      updatedAt: new Date().toISOString(),
      comments: [
        ...(order.comments || []),
        {
          userName: user?.name ?? '—',
          comment: `Dados do cliente alterados — ${changes.join('; ')}`,
          createdAt: new Date().toISOString(),
        },
      ],
    })
  },

  /**
   * Replaces how the order is delivered (pickup vs. shipping, and the
   * address) and records the change in the comments, the same way an item
   * edit is logged.
   */
  async setDelivery(order: Order, delivery: DeliveryInfo): Promise<void> {
    const user = UsersService.getStoredUser()

    await updateDoc(doc(ordersRef, order.id), {
      delivery,
      updatedAt: new Date().toISOString(),
      comments: [
        ...(order.comments || []),
        {
          userName: user?.name ?? '—',
          comment: describeDeliveryChange(order.delivery, delivery),
          createdAt: new Date().toISOString(),
        },
      ],
    })
  },

  async setShipping(
    order: Order,
    shipping: { cost: number; notes: string },
  ): Promise<void> {
    await updateDoc(doc(ordersRef, order.id), {
      shippingCost: shipping.cost,
      shippingNotes: shipping.notes,
      updatedAt: new Date().toISOString(),
    })
  },

  /**
   * Replaces the order's items and records, in the comments, who changed what
   * and why — the trail is written in the same update as the change itself, so
   * an edit can never exist without its log.
   */
  async updateOrderItems(
    order: Order,
    items: CartItem[],
    changes: ItemChange[],
    reason?: string,
  ): Promise<void> {
    const user = UsersService.getStoredUser()
    const totalAfter = orderGrandTotal({ ...order, items })

    await updateDoc(doc(ordersRef, order.id), {
      items,
      updatedAt: new Date().toISOString(),
      comments: [
        ...(order.comments || []),
        {
          userName: user?.name ?? '—',
          comment: describeChanges(changes, {
            reason,
            totalBefore: orderGrandTotal(order),
            totalAfter,
          }),
          createdAt: new Date().toISOString(),
        },
      ],
    })
  },

  async addCommentToOrder(order: Order, comment: string): Promise<void> {
    const user = UsersService.getStoredUser()

    await updateDoc(doc(ordersRef, order.id), {
      comments: [
        ...(order.comments || []),
        {
          userName: user?.name ?? '—',
          comment,
          createdAt: new Date().toISOString(),
        },
      ],
    })
  },
}
