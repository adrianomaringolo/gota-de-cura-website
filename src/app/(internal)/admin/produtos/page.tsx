'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { Copy, FileSpreadsheet } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'buildgrid-ui'
import { ActionMenu } from '@/components/admin/ActionMenu'
import { AdminHeading, Panel, Td, Th, TableWrap } from '@/components/admin/AdminUI'
import { StockHistoryDialog } from '@/components/admin/StockHistoryDialog'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { Badge, EmptyState, LoadingRows } from '@/components/ui/Feedback'
import { formatCurrency, formatDateAndTime, formatTimeAgo } from '@/lib/format'
import { productTypes } from '@/lib/product-types'
import type { ProductItem, StockMovement } from '@/lib/types'
import { ProductsService } from '@/services/products'
import { StockService } from '@/services/stock'

type StockMovementEntry = StockMovement & { productId: string }

const DAY_MS = 24 * 60 * 60 * 1000

const RANGE_OPTIONS = [
  { value: '7', label: 'Últimos 7 dias' },
  { value: '15', label: 'Últimos 15 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
]

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[] | null>(null)
  const [type, setType] = useState('all')
  const [exporting, setExporting] = useState(false)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [historyOf, setHistoryOf] = useState<ProductItem | null>(null)
  const [history, setHistory] = useState<StockMovementEntry[] | null>(null)
  const [tab, setTab] = useState('produtos')
  const [rangeDays, setRangeDays] = useState('30')

  const load = async () => setProducts(await ProductsService.getProducts())
  const loadHistory = async (days: string) => {
    setHistory(null)
    const since = new Date(Date.now() - Number(days) * DAY_MS)
    setHistory(await StockService.getAllHistory(since))
  }

  useEffect(() => {
    void load()
  }, [])

  useEffect(() => {
    void loadHistory(rangeDays)
  }, [rangeDays])

  const productName = (productId: string) =>
    products?.find((product) => product.id === productId)?.name ?? productId

  const lastUpdateTag =
    history && history.length > 0 ? formatTimeAgo(new Date(history[0].createdAt)) : null

  /**
   * One card per order+kind+instant: the lines a `StockService.move` call
   * wrote together (e.g. a withdrawal with three products) share the same
   * order, type and timestamp, so that triple groups them back into one.
   * Sorted newest first, independent of `history`'s own order.
   */
  const historyGroups = useMemo(() => {
    if (!history) return null
    const groups = new Map<
      string,
      {
        key: string
        type: StockMovement['type']
        userName: string
        createdAt: string
        orderNumber: number
        lines: { productId: string; quantity: number }[]
      }
    >()
    for (const movement of history) {
      const key = `${movement.orderRef}-${movement.type}-${movement.createdAt}`
      const line = { productId: movement.productId, quantity: movement.quantity }
      const existing = groups.get(key)
      if (existing) existing.lines.push(line)
      else {
        groups.set(key, {
          key,
          type: movement.type,
          userName: movement.userName,
          createdAt: movement.createdAt,
          orderNumber: movement.orderNumber,
          lines: [line],
        })
      }
    }
    return [...groups.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [history])

  const filtered = useMemo(
    () =>
      (products ?? [])
        .filter((product) => type === 'all' || product.type === type)
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [products, type],
  )

  const exportToExcel = async () => {
    setExporting(true)
    try {
      // Loaded on demand: the library only matters when someone exports.
      const { default: writeExcelFile } = await import('write-excel-file/browser')
      // "Todas as categorias" keeps the plain name; otherwise the category is
      // appended as a lowercase, accent-free slug.
      const slug = type
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
      const fileName = type === 'all' || !slug ? 'produtos' : `produtos-${slug}`
      const header = (value: string) => ({ value, fontWeight: 'bold' as const })

      await writeExcelFile(filtered, {
        columns: [
          {
            header: header('Código'),
            cell: (product: ProductItem) => ({ value: product.id }),
            width: 14,
          },
          {
            header: header('Produto'),
            cell: (product: ProductItem) => ({ value: product.name }),
            width: 44,
          },
          {
            header: header('Categoria'),
            cell: (product: ProductItem) => ({ value: product.type ?? '' }),
            width: 26,
          },
          {
            header: header('Preço (R$)'),
            cell: (product: ProductItem) => ({
              value: product.price,
              type: Number,
              format: '#,##0.00',
            }),
            width: 14,
          },
          {
            header: header('Quantidade'),
            cell: (product: ProductItem) => ({
              value: product.amount ?? 0,
              type: Number,
            }),
            width: 13,
          },
          {
            header: header('Disponibilidade'),
            cell: (product: ProductItem) => ({
              value: product.available ? 'Disponível' : 'Esgotado',
            }),
            width: 16,
          },
        ],
      }).toFile(`${fileName}-${format(new Date(), 'yyyy-MM-dd')}.xlsx`)
    } catch (error) {
      console.error('Falha ao exportar os produtos', error)
      toast.error('Não foi possível exportar a planilha')
    } finally {
      setExporting(false)
    }
  }

  const copyQuantities = () => {
    const text = filtered
      .map((product) => `${product.name}: ${product.amount ?? 0}`)
      .join('\n')
    navigator.clipboard.writeText(text).then(
      () => toast.success('Quantidades copiadas'),
      () => toast.error('Não foi possível copiar'),
    )
  }

  const patch = (id: string, changes: Partial<ProductItem>) =>
    setProducts((current) =>
      (current ?? []).map((product) =>
        product.id === id ? { ...product, ...changes } : product,
      ),
    )

  const save = async (product: ProductItem) => {
    setSavingId(product.id)
    try {
      await ProductsService.saveProduct(product)
      toast.success(`${product.name} atualizado`)
    } catch {
      toast.error('Não foi possível salvar')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <>
      <AdminHeading
        title="Disponibilidade e estoque"
        description="Tirar a disponibilidade impede novos pedidos do produto, mas ele continua visível no site. A quantidade desce sozinha quando um pedido avisa a retirada de produtos (e volta numa devolução); o histórico de cada produto fica em “Histórico”."
        actions={
          tab === 'produtos' ? (
            <>
              <ActionMenu
                variant="button"
                items={[
                  {
                    label: exporting ? 'Exportando…' : 'Exportar para Excel',
                    icon: <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />,
                    onSelect: exportToExcel,
                    disabled: exporting || filtered.length === 0,
                  },
                  {
                    label: 'Copiar quantidades',
                    icon: <Copy className="h-4 w-4" aria-hidden="true" />,
                    onSelect: copyQuantities,
                    disabled: filtered.length === 0,
                  },
                ]}
              />
              <Select
                aria-label="Filtrar por categoria"
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="w-72"
              >
                <option value="all">Todas as categorias</option>
                {productTypes.map((productType) => (
                  <option key={productType.id} value={productType.type}>
                    {productType.type}
                  </option>
                ))}
              </Select>
            </>
          ) : (
            <Select
              aria-label="Filtrar por período"
              value={rangeDays}
              onChange={(event) => setRangeDays(event.target.value)}
              className="w-56"
            >
              {RANGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          )
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="produtos">Produtos</TabsTrigger>
          <TabsTrigger value="historico">
            Histórico
            {lastUpdateTag && (
              <Badge tone="neutral" className="ml-2">
                {lastUpdateTag}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="produtos">
          {products === null ? (
            <LoadingRows rows={8} />
          ) : filtered.length === 0 ? (
            <EmptyState title="Nenhum produto nesta categoria" />
          ) : (
            <TableWrap>
              <thead>
                <tr>
                  <Th>Produto</Th>
                  <Th className="text-right">Preço</Th>
                  <Th>Quantidade</Th>
                  <Th>Disponibilidade</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <Td>
                      <span className="font-medium">{product.name}</span>
                      <span className="block text-xs text-ink-muted">
                        {product.type} · {product.id}
                      </span>
                    </Td>
                    <Td className="text-right tabular-nums">
                      {formatCurrency(product.price)}
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <label className="sr-only" htmlFor={`qty-${product.id}`}>
                          Quantidade de {product.name}
                        </label>
                        <input
                          id={`qty-${product.id}`}
                          type="number"
                          min={0}
                          value={product.amount ?? 0}
                          onChange={(event) =>
                            patch(product.id, { amount: Number(event.target.value) })
                          }
                          className="w-20 rounded-lg border border-line bg-surface px-3 py-2 text-sm tabular-nums"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => save(product)}
                          disabled={savingId === product.id}
                        >
                          Salvar
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setHistoryOf(product)}
                        >
                          Histórico
                        </Button>
                      </div>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        {product.available ? (
                          <Badge tone="positive">Disponível</Badge>
                        ) : (
                          <Badge tone="warning">Esgotado</Badge>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={savingId === product.id}
                          onClick={() => {
                            const next = { ...product, available: !product.available }
                            patch(product.id, { available: next.available })
                            void save(next)
                          }}
                        >
                          {product.available ? 'Indisponibilizar' : 'Disponibilizar'}
                        </Button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </TabsContent>

        <TabsContent value="historico">
          {historyGroups === null ? (
            <LoadingRows rows={5} />
          ) : historyGroups.length === 0 ? (
            <EmptyState title="Nenhuma retirada ou devolução registrada" />
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {historyGroups.map((group) => (
                <Panel key={group.key} className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Badge tone={group.type === 'withdrawal' ? 'warning' : 'positive'}>
                        {group.type === 'withdrawal' ? 'Retirada' : 'Devolução'}
                      </Badge>
                      <span className="text-sm text-ink-soft">Por {group.userName}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="tabular-nums text-ink-soft">
                        {formatDateAndTime(new Date(group.createdAt))}
                      </span>
                      <Link
                        href={`/admin/pedidos/${group.orderNumber}`}
                        className="font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand"
                      >
                        Pedido #{group.orderNumber}
                      </Link>
                    </div>
                  </div>
                  <ul className="mt-3 divide-y divide-line">
                    {group.lines.map((line) => (
                      <li
                        key={line.productId}
                        className="flex items-center justify-between gap-3 py-1.5 text-sm"
                      >
                        <span className="text-ink">{productName(line.productId)}</span>
                        <span className="font-medium tabular-nums text-ink">
                          {group.type === 'withdrawal' ? '−' : '+'}
                          {line.quantity}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Panel>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <StockHistoryDialog product={historyOf} onClose={() => setHistoryOf(null)} />
    </>
  )
}
