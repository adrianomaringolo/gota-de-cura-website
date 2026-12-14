'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import {
  AlertTriangle,
  ClipboardList,
  Copy,
  FileSpreadsheet,
  Loader2,
} from 'lucide-react'
import {
  DataTable,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type DataTableColumn,
} from 'buildgrid-ui'
import { ActionMenu } from '@/components/admin/ActionMenu'
import { AdminHeading, Panel } from '@/components/admin/AdminUI'
import { OutputReportDialog } from '@/components/admin/OutputReportDialog'
import { StockHistoryDialog } from '@/components/admin/StockHistoryDialog'
import {
  formatStockChange,
  StockMovementBadge,
} from '@/components/admin/StockMovementBadge'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { Badge, EmptyState, LoadingRows } from '@/components/ui/Feedback'
import {
  formatCurrency,
  formatDateAndTime,
  formatTime,
  formatTimeAgo,
} from '@/lib/format'
import { productTypes } from '@/lib/product-types'
import { groupStockHistory, type StockMovementEntry } from '@/lib/stock-history'
import type { ProductItem } from '@/lib/types'
import { ProductsService } from '@/services/products'
import { StockService } from '@/services/stock'

const DAY_MS = 24 * 60 * 60 * 1000

const RANGE_OPTIONS = [
  { value: '7', label: 'Últimos 7 dias' },
  { value: '15', label: 'Últimos 15 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
]

/** Stock below this many units gets the warning icon. */
const LOW_STOCK = 5

const HEAD =
  'border-b border-line bg-canvas-sunk px-4 py-3 text-xs font-semibold tracking-wide text-ink-soft uppercase'
const CELL = 'border-b border-line px-4 py-3 align-middle text-sm text-ink'

const normalise = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

type ProductRow = ProductItem & { searchText: string }

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[] | null>(null)
  const [type, setType] = useState('all')
  const [exporting, setExporting] = useState(false)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)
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

  const historyGroups = useMemo(
    () => (history ? groupStockHistory(history) : null),
    [history],
  )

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
      await StockService.saveProduct(product)
      toast.success(`${product.name} atualizado`)
      void loadHistory(rangeDays)
    } catch {
      toast.error('Não foi possível salvar')
    } finally {
      setSavingId(null)
    }
  }

  const rows = useMemo<ProductRow[]>(
    () =>
      filtered.map((product) => ({
        ...product,
        searchText: normalise(`${product.name} ${product.id} ${product.type ?? ''}`),
      })),
    [filtered],
  )

  const columns: DataTableColumn<ProductRow>[] = [
    {
      key: 'name',
      title: 'Produto',
      sortable: true,
      headerClassName: HEAD,
      cellClassName: CELL,
      customRenderer: (_, product) => (
        <>
          <span className="font-medium">{product.name}</span>
          <span className="block text-xs text-ink-muted">
            {product.type} · {product.id}
          </span>
        </>
      ),
    },
    {
      key: 'price',
      title: 'Preço',
      sortable: true,
      align: 'right',
      headerClassName: HEAD,
      cellClassName: CELL,
      customRenderer: (_, product) => (
        <span className="tabular-nums">{formatCurrency(product.price)}</span>
      ),
    },
    {
      key: 'amount',
      title: 'Quantidade',
      sortable: true,
      headerClassName: HEAD,
      cellClassName: CELL,
      customRenderer: (_, product) => {
        const low = (product.amount ?? 0) < LOW_STOCK
        return (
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
              aria-busy={savingId === product.id}
            >
              {savingId === product.id && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {savingId === product.id ? 'Salvando…' : 'Salvar'}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setHistoryOf(product)}>
              Histórico
            </Button>
            {low && (
              <span
                role="img"
                title={`Estoque baixo: menos de ${LOW_STOCK} unidades`}
                aria-label={`Estoque baixo: menos de ${LOW_STOCK} unidades`}
              >
                <AlertTriangle className="h-5 w-5 text-warning" aria-hidden="true" />
              </span>
            )}
          </div>
        )
      },
    },
    {
      key: 'available',
      title: 'Disponibilidade',
      headerClassName: HEAD,
      cellClassName: CELL,
      customRenderer: (_, product) => (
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
      ),
    },
  ]

  return (
    <>
      <AdminHeading
        title="Disponibilidade e estoque"
        description="Tirar a disponibilidade impede novos pedidos do produto, mas ele continua visível no site. A quantidade desce sozinha quando um pedido avisa a retirada de produtos (e volta numa devolução); alterar e salvar a quantidade registra um ajuste. O histórico de cada produto fica em “Histórico”."
        actions={
          tab === 'produtos' ? (
            <>
              <ActionMenu
                variant="button"
                items={[
                  {
                    label: 'Importar relatório de saída',
                    icon: <ClipboardList className="h-4 w-4" aria-hidden="true" />,
                    onSelect: () => setImporting(true),
                    disabled: !products,
                  },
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
            <DataTable
              data={rows}
              columns={columns}
              searchFields={['searchText']}
              pageSize={25}
              className="[&_*]:border-line [&_table]:border-collapse [&_tbody_tr]:hover:bg-canvas-sunk/50"
              tools={{
                search: { placeholder: 'Nome, código ou categoria' },
                filter: { hide: true },
                columnSelector: { hide: true },
                rowSelector: { hide: true },
                export: { hide: true },
              }}
              labels={{
                searchPlaceholder: 'Nome, código ou categoria',
                paginationCounter:
                  'Mostrando {{startIndex}} a {{endIndex}} de {{totalItems}} produtos',
                noDataAvailable: 'Nenhum produto encontrado.',
                noResultsWithFilters: 'Nenhum produto encontrado.',
                searchBadgePrefix: 'Busca',
                sortBadgePrefix: 'Ordem',
                clearAllButton: 'Limpar',
              }}
            />
          )}
        </TabsContent>

        <TabsContent value="historico">
          {historyGroups === null ? (
            <LoadingRows rows={5} />
          ) : historyGroups.length === 0 ? (
            <EmptyState title="Nenhuma movimentação no período" />
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {historyGroups.map((group) => (
                <Panel key={group.key} className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <StockMovementBadge type={group.type} />
                      <span className="text-sm text-ink-soft">Por {group.userName}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="tabular-nums text-ink-soft">
                        {formatDateAndTime(new Date(group.startedAt))}
                        {formatTime(new Date(group.startedAt)) !==
                          formatTime(new Date(group.createdAt)) &&
                          ` – ${formatTime(new Date(group.createdAt))}`}
                      </span>
                      {group.orderNumber !== undefined && (
                        <Link
                          href={`/admin/pedidos/${group.orderNumber}`}
                          className="font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand"
                        >
                          Pedido #{group.orderNumber}
                        </Link>
                      )}
                    </div>
                  </div>
                  <ul className="mt-3 divide-y divide-line">
                    {group.lines.map((line) => (
                      <li
                        key={`${line.productId}-${line.id}`}
                        className="flex items-center justify-between gap-3 py-1.5 text-sm"
                      >
                        <span className="text-ink">{productName(line.productId)}</span>
                        <span className="flex items-center gap-3 tabular-nums">
                          {line.type === 'adjustment' && (
                            <span className="text-xs text-ink-muted">
                              {formatTime(new Date(line.createdAt))} ·{' '}
                              {line.balanceAfter - line.quantity} → {line.balanceAfter}
                            </span>
                          )}
                          <span className="font-medium text-ink">
                            {formatStockChange(line)}
                          </span>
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

      <OutputReportDialog
        open={importing}
        products={products ?? []}
        onClose={() => setImporting(false)}
        onImported={() => {
          void load()
          void loadHistory(rangeDays)
        }}
      />
    </>
  )
}
