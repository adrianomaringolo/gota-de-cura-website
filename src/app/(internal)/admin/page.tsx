'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Copy } from 'lucide-react'
import { AdminHeading, StatValue } from '@/components/admin/AdminUI'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Feedback'
import { useLoggedUser } from '@/lib/hooks'
import { visibleSections } from '@/lib/admin-nav'
import { computeOrderKpis, formatDuration, formatPercent } from '@/lib/order-kpis'
import type { Order, ProductItem } from '@/lib/types'
import { OrdersService } from '@/services/orders'
import { ProductsService } from '@/services/products'
import { TestimonyService, testimonyStatus } from '@/services/testimony'

/** How many of the latest orders the KPIs are computed over. */
const KPI_WINDOW = 50

function OrderKpiSection() {
  const [orders, setOrders] = useState<Order[] | null>(null)

  useEffect(() => {
    OrdersService.getRecentOrders(KPI_WINDOW)
      .then(setOrders)
      .catch(() => setOrders([]))
  }, [])

  const kpis = useMemo(() => (orders ? computeOrderKpis(orders) : null), [orders])

  if (!kpis || kpis.total === 0) return null

  return (
    <section aria-labelledby="kpis-title" className="mb-10">
      <h2 id="kpis-title" className="font-display text-xl font-semibold text-ink">
        Pedidos em números
      </h2>
      <p className="mt-1 mb-4 text-sm text-ink-soft">
        Considera os {kpis.total} pedidos mais recentes.
      </p>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatValue
          label="Tempo médio de atendimento"
          value={formatDuration(kpis.avgFirstResponseMs)}
          hint={`Da entrada até sair de "Em espera" · ${kpis.firstResponseSample} pedidos`}
          tone="brand"
        />
        <StatValue
          label="Tempo médio de fechamento"
          value={formatDuration(kpis.avgCloseMs)}
          hint={`Da entrada até "Finalizado", sem cancelados · ${kpis.closeSample} pedidos`}
          tone="brand"
        />
        <StatValue
          label="Aguardando atendimento"
          value={kpis.waiting}
          hint='Pedidos ainda "Em espera"'
        />
        <StatValue
          label="Parados há mais de 2 dias"
          value={kpis.stale}
          hint="Abertos, sem mudança de status"
        />
        <StatValue label="Em aberto" value={kpis.open} />
        <StatValue label="Finalizados" value={kpis.finalized} />
        <StatValue
          label="Taxa de cancelamento"
          value={formatPercent(kpis.cancelRate)}
          hint={`${kpis.canceled} de ${kpis.total} pedidos`}
        />
        <StatValue
          label="Com entrega (vs. retirada)"
          value={formatPercent(kpis.shippingShare)}
          hint="Entre os não cancelados"
        />
        <StatValue
          label="Mais pedidos"
          value={
            <span className="block text-base leading-snug">
              {kpis.topProducts.length
                ? kpis.topProducts.map((p) => `${p.name} (${p.amount})`).join(', ')
                : '—'}
            </span>
          }
          hint="Unidades, sem cancelados"
        />
      </div>
    </section>
  )
}

/** Same threshold as the products page: fewer than this many units is "low". */
const LOW_STOCK = 5

function StockList({
  title,
  empty,
  items,
  tone,
  onCopy,
}: {
  title: string
  empty: string
  items: ProductItem[]
  tone: 'danger' | 'warning'
  /** Shows a "Copiar lista" button next to the title when given. */
  onCopy?: () => void
}) {
  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-display text-base font-semibold text-ink">
          {title}
          <Badge tone={tone === 'danger' ? 'warning' : 'neutral'}>{items.length}</Badge>
        </h3>
        {onCopy && items.length > 0 && (
          <Button size="sm" variant="ghost" onClick={onCopy}>
            <Copy className="h-4 w-4" aria-hidden="true" />
            Copiar lista
          </Button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-ink-soft">{empty}</p>
      ) : (
        <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto">
          {items.map((product) => (
            <li key={product.id}>
              <Link
                href="/admin/produtos"
                className="flex items-center justify-between gap-3 py-2 text-sm text-ink hover:text-brand"
              >
                <span className="min-w-0 truncate">{product.name}</span>
                <span className="shrink-0 tabular-nums text-ink-soft">
                  {product.amount ?? 0} un.
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function StockSection() {
  const [products, setProducts] = useState<ProductItem[] | null>(null)

  useEffect(() => {
    ProductsService.getProducts()
      .then(setProducts)
      .catch(() => setProducts([]))
  }, [])

  const { zeroed, low } = useMemo(() => {
    const visible = (products ?? []).filter((p) => !p.hidden)
    const byName = (a: ProductItem, b: ProductItem) => a.name.localeCompare(b.name, 'pt-BR')
    return {
      zeroed: visible.filter((p) => (p.amount ?? 0) <= 0).sort(byName),
      low: visible
        .filter((p) => (p.amount ?? 0) > 0 && (p.amount ?? 0) < LOW_STOCK)
        .sort((a, b) => (a.amount ?? 0) - (b.amount ?? 0) || byName(a, b)),
    }
  }, [products])

  const copyList = (items: ProductItem[]) => () => {
    const text = items.map((product) => `- ${product.amount ?? 0} - ${product.name}`).join('\n')
    navigator.clipboard.writeText(text).then(
      () => toast.success('Lista copiada'),
      () => toast.error('Não foi possível copiar'),
    )
  }

  if (!products) return null

  return (
    <section aria-labelledby="stock-title" className="mb-10">
      <h2 id="stock-title" className="font-display text-xl font-semibold text-ink">
        Estoque
      </h2>
      <p className="mt-1 mb-4 text-sm text-ink-soft">
        Produtos sem unidades e com menos de {LOW_STOCK} unidades.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        <StockList
          title="Zerados"
          empty="Nenhum produto zerado."
          items={zeroed}
          tone="danger"
          onCopy={copyList(zeroed)}
        />
        <StockList
          title="Estoque baixo"
          empty="Nenhum produto com estoque baixo."
          items={low}
          tone="warning"
          onCopy={copyList(low)}
        />
      </div>
    </section>
  )
}

/** Only for admins — the testimonies page is theirs to moderate. */
function PendingTestimoniesNotice() {
  const [pending, setPending] = useState(0)

  useEffect(() => {
    TestimonyService.getAll()
      .then((all) =>
        setPending(all.filter((item) => testimonyStatus(item) === 'pending').length),
      )
      .catch(() => setPending(0))
  }, [])

  if (pending === 0) return null

  return (
    <Link
      href="/admin/depoimentos"
      className="mb-8 flex items-center justify-between gap-4 rounded-xl border border-warning/30 bg-warning-tint px-5 py-4 transition-colors hover:border-warning/60"
    >
      <span className="text-sm text-ink">
        <strong className="font-semibold">
          {pending === 1 ? '1 depoimento novo' : `${pending} depoimentos novos`}
        </strong>{' '}
        aguardando avaliação.
      </span>
      <span className="shrink-0 text-sm font-medium text-brand">Avaliar →</span>
    </Link>
  )
}

const ACCESS = {
  admin: { label: 'Admin', tone: 'brand' },
  team: { label: 'Equipe', tone: 'neutral' },
} as const

/** Descriptions only — which sections exist, and who may see them, lives in
 *  admin-nav.ts so the dashboard can never drift from the menu. */
const DESCRIPTIONS: Record<string, { title: string; text: string }> = {
  '/admin/pedidos': {
    title: 'Pedidos',
    text: 'Ver, acompanhar e mudar o status dos pedidos do site.',
  },
  '/admin/clientes': {
    title: 'Clientes',
    text: 'Pedidos agrupados por cliente, pelo número de celular.',
  },
  '/admin/produtos': {
    title: 'Disponibilidade',
    text: 'Marcar produtos como disponíveis ou esgotados e anotar quantidades.',
  },
  '/admin/gerenciamento': {
    title: 'Gerenciar produtos',
    text: 'Criar, editar e excluir produtos do catálogo.',
  },
  '/admin/visitas': {
    title: 'Visitas',
    text: 'Conferir inscritos por data e enviar o e-mail de agradecimento.',
  },
  '/admin/cupons': {
    title: 'Cupons',
    text: 'Criar cupons de desconto e vale-presente.',
  },
  '/admin/cromatografias': {
    title: 'Cromatografias',
    text: 'Publicar e editar os laudos exibidos no site.',
  },
  '/admin/relatorios': {
    title: 'Relatórios',
    text: 'Receita e volume de pedidos por período.',
  },
  '/admin/depoimentos': {
    title: 'Depoimentos',
    text: 'Aprovar, editar e cadastrar os depoimentos exibidos na página inicial.',
  },
  '/admin/usuarios': {
    title: 'Usuários',
    text: 'Quem acessa o painel, quem é administrador e redefinição de senha.',
  },
}

export default function AdminHomePage() {
  const { user, isAdmin } = useLoggedUser()
  const firstName = user?.name?.split(' ')[0] ?? ''

  return (
    <>
      <AdminHeading title={`Olá, ${firstName}`} description="Escolha por onde começar." />

      {isAdmin && <PendingTestimoniesNotice />}

      <StockSection />

      <OrderKpiSection />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibleSections(user)
          .map((section) => ({ ...section, ...DESCRIPTIONS[section.href] }))
          .map((shortcut) => {
            const access = shortcut.adminOnly ? ACCESS.admin : ACCESS.team

            return (
              <Link
                key={shortcut.href}
                href={shortcut.href}
                className="group flex flex-col rounded-xl border border-line bg-surface p-5 transition-[border-color,box-shadow] hover:border-brand/40 hover:shadow-lift"
              >
                <h2 className="flex items-center justify-between font-display text-lg font-semibold text-ink">
                  {shortcut.title}
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 text-ink-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </h2>
                <p className="mt-1.5 text-sm text-ink-soft">{shortcut.text}</p>
                {/* Only an admin sees a mix of both labels; for the team every
                    card they can reach says the same thing, so it is noise. */}
                {isAdmin && (
                  <div className="mt-auto pt-4">
                    <Badge tone={access.tone}>
                      <span className="sr-only">Acesso: </span>
                      {access.label}
                    </Badge>
                  </div>
                )}
              </Link>
            )
          })}
      </div>
    </>
  )
}
