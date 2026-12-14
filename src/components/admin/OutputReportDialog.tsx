'use client'

import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Badge, Spinner } from '@/components/ui/Feedback'
import { Textarea } from '@/components/ui/Field'
import { cn } from '@/lib/cn'
import { parseOutputReport, type ReportLine } from '@/lib/output-report'
import type { ProductItem } from '@/lib/types'
import { StockService } from '@/services/stock'

type Row = ReportLine & { key: number }

const STATUS = {
  matched: { label: 'Identificado', tone: 'positive' },
  review: { label: 'Conferir', tone: 'warning' },
  unmatched: { label: 'Não identificado', tone: 'danger' },
} as const

const CONTROL = 'h-10 rounded-lg border border-line bg-surface px-3 text-sm text-ink'

const byName = (a: ProductItem, b: ProductItem) => a.name.localeCompare(b.name, 'pt-BR')

export function OutputReportDialog({
  open,
  products,
  onClose,
  onImported,
}: {
  open: boolean
  products: ProductItem[]
  onClose: () => void
  onImported: () => void
}) {
  const [text, setText] = useState('')
  /** Null while the report is still being typed. */
  const [rows, setRows] = useState<Row[] | null>(null)
  const [saving, setSaving] = useState(false)

  const byId = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  )

  const shelves = useMemo(() => {
    const groups = new Map<string, ProductItem[]>()
    for (const product of [...products].sort(byName)) {
      const type = product.type || 'Sem categoria'
      groups.set(type, [...(groups.get(type) ?? []), product])
    }
    return [...groups].sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
  }, [products])

  const ready = (rows ?? []).filter(
    (row) => row.status === 'matched' && row.productId && row.quantity > 0,
  )
  const toReview = (rows ?? []).filter((row) => row.status === 'review').length
  const ignored = (rows?.length ?? 0) - ready.length - toReview
  const units = ready.reduce((sum, row) => sum + row.quantity, 0)

  /** Units each product loses in total, since a report may list it twice. */
  const totals = new Map<string, number>()
  for (const row of rows ?? []) {
    if (row.productId) {
      totals.set(row.productId, (totals.get(row.productId) ?? 0) + row.quantity)
    }
  }

  const update = (key: number, patch: Partial<Row>) =>
    setRows((current) =>
      (current ?? []).map((row) => (row.key === key ? { ...row, ...patch } : row)),
    )

  const identify = () => {
    const parsed = parseOutputReport(text, products)
    if (parsed.length === 0) {
      toast.error('Nenhuma linha de produto encontrada')
      return
    }
    setRows(parsed.map((line, key) => ({ ...line, key })))
  }

  const confirm = async () => {
    setSaving(true)
    try {
      await StockService.registerOutput(
        ready.map((row) => ({ id: row.productId!, quantity: row.quantity })),
      )
      toast.success(`Saída registrada: ${units} unidade(s)`)
      setText('')
      setRows(null)
      onClose()
      onImported()
    } catch (error) {
      console.error('Falha ao registrar a saída', error)
      toast.error('Não foi possível registrar a saída')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title="Importar relatório de saída"
      description={
        rows
          ? 'Confira cada linha. A baixa no estoque só acontece ao registrar a saída.'
          : 'Cole a lista, um produto por linha, com a quantidade que saiu.'
      }
      closeOnBackdrop={false}
      footer={
        rows ? (
          <>
            <Button variant="ghost" onClick={() => setRows(null)} disabled={saving}>
              Voltar ao texto
            </Button>
            <Button
              onClick={confirm}
              disabled={saving || toReview > 0 || ready.length === 0}
            >
              {saving ? <Spinner className="h-4 w-4" /> : 'Registrar saída'}
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={identify} disabled={!text.trim()}>
              Identificar produtos
            </Button>
          </>
        )
      }
    >
      {rows === null ? (
        <Textarea
          label="Relatório"
          rows={12}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={
            'Qtd\tProduto\n1\tHidrolato de Imortelle (120ml)\n2\tPomadinha de lavanda\n6\tSabonete Lavanda'
          }
          hint="A quantidade pode vir antes ou depois do nome; linha sem número conta como 1. Título com data e cabeçalho da tabela são ignorados."
        />
      ) : (
        <>
          <p className="mb-3 text-sm text-ink-soft tabular-nums" role="status">
            {ready.length} linha(s) pronta(s), {units} unidade(s)
            {toReview > 0 && ` · ${toReview} para conferir antes de registrar`}
            {ignored > 0 && ` · ${ignored} sem baixa (sem produto ou quantidade zero)`}
          </p>
          <ul className="divide-y divide-line rounded-xl border border-line">
            {rows.map((row) => {
              const stock = row.productId ? (byId.get(row.productId)?.amount ?? 0) : null
              const total = row.productId ? (totals.get(row.productId) ?? 0) : 0
              const suggested = row.suggestions
                .map((id) => byId.get(id))
                .filter((product) => product !== undefined)

              return (
                <li
                  key={row.key}
                  className={cn('px-4 py-3', row.status !== 'matched' && 'bg-canvas')}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={STATUS[row.status].tone}>
                      {STATUS[row.status].label}
                    </Badge>
                    <span className="min-w-0 flex-1 text-sm break-words text-ink-soft">
                      “{row.text}”
                    </span>
                    {row.status === 'review' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => update(row.key, { status: 'matched' })}
                      >
                        Está certo
                      </Button>
                    )}
                    <button
                      type="button"
                      aria-label={`Remover a linha “${row.text}”`}
                      onClick={() =>
                        setRows(rows.filter((other) => other.key !== row.key))
                      }
                      className="grid h-9 w-9 place-items-center rounded-full text-ink-muted transition-colors hover:bg-danger-tint hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-2 flex gap-2">
                    <select
                      aria-label={`Produto da linha “${row.text}”`}
                      value={row.productId ?? ''}
                      onChange={(event) =>
                        update(row.key, {
                          productId: event.target.value || null,
                          status: event.target.value ? 'matched' : 'unmatched',
                        })
                      }
                      className={cn(CONTROL, 'min-w-0 flex-1')}
                    >
                      <option value="">Escolher produto…</option>
                      {suggested.length > 0 && (
                        <optgroup label="Sugestões">
                          {suggested.map((product) => (
                            <option key={`s-${product.id}`} value={product.id}>
                              {product.name}
                              {product.type?.startsWith('Hidrolatos - 120') && ' (120ml)'}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {shelves.map(([type, items]) => (
                        <optgroup key={type} label={type}>
                          {items
                            .filter((product) => !row.suggestions.includes(product.id))
                            .map((product) => (
                              <option key={product.id} value={product.id}>
                                {product.name}
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      aria-label={`Quantidade da linha “${row.text}”`}
                      value={row.quantity}
                      onChange={(event) =>
                        update(row.key, {
                          quantity: Math.max(
                            0,
                            Math.floor(Number(event.target.value) || 0),
                          ),
                          quantityFound: true,
                        })
                      }
                      className={cn(CONTROL, 'w-20 text-right tabular-nums')}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
                    {stock !== null &&
                      `Estoque: ${stock} → ${Math.max(0, stock - total)}`}
                    {stock !== null && total > stock && (
                      <span className="ml-2 font-medium text-danger">
                        Saída maior que o estoque anotado; ficará em 0.
                      </span>
                    )}
                    {!row.quantityFound && (
                      <span className="ml-2 font-medium text-warning">
                        Linha sem quantidade: considerei 1.
                      </span>
                    )}
                  </p>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </Dialog>
  )
}
