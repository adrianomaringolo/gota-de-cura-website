import type { ProductItem } from './types'

/**
 * Reads a free-text "relatório de saída" (one product per line, with a quantity)
 * and finds which catalogue product each line means. Lines are typed by hand, so
 * names are abbreviated, misspelled or missing the category and size.
 */

export type MatchStatus = 'matched' | 'review' | 'unmatched'

export interface ReportLine {
  /** The line as typed. */
  text: string
  quantity: number
  /** False when the line had no number and `quantity` is the assumed 1. */
  quantityFound: boolean
  status: MatchStatus
  productId: string | null
  /** Best candidates, most likely first. */
  suggestions: string[]
}

/** At or above this score, and clear of the runner-up, a match needs no review. */
const SURE_SCORE = 0.76
const SURE_MARGIN = 0.07
/** The margin over other kinds of product when the line names no kind. */
const BARE_NAME_MARGIN = 0.3
/** Below this the line is left without a product. */
const MIN_SCORE = 0.45

const STOPWORDS = new Set([
  'de',
  'da',
  'do',
  'das',
  'dos',
  'e',
  'com',
  'em',
  'para',
  'o',
  'a',
  'un',
  'und',
  'unid',
  'unidade',
  'unidades',
  'frasco',
  'frascos',
  'vidro',
  'vidros',
])

/** Words that name a kind of product rather than which one it is. */
const CATEGORIES = new Set([
  'hidrolato',
  'oleo',
  'essencial',
  'resina',
  'diluicao',
  'sabonete',
  'argila',
  'manteiga',
  'tintura',
  'spray',
  'bruma',
  'sal',
  'banho',
  'pomada',
  'creme',
  'caneca',
  'colonia',
  'vale',
])

/** Spellings and shorthands folded into the catalogue's word, after singularising. */
const SYNONYMS: Record<string, string> = {
  sais: 'sal',
  oe: 'oleo essencial',
  hidro: 'hidrolato',
  hidrolado: 'hidrolato',
  sab: 'sabonete',
  sabonetinho: 'sabonete',
  pomadinha: 'pomada',
  diluido: 'diluicao',
  diluida: 'diluicao',
  diluicoe: 'diluicao',
  immortelle: 'imortelle',
  bonequinha: 'boneca',
  imortele: 'imortelle',
  'tea-tree': 'melaleuca',
}

const fold = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const SIZE_PATTERN = /(\d+(?:[.,]\d+)?)\s*(ml|litros?|lt?)(?![a-z])/

/** Volume in ml named in a text ("1 litro" → 1000), or null. */
const sizeOf = (text: string) => {
  const found = fold(text).match(SIZE_PATTERN)
  if (!found) return /\blitro\b/.test(fold(text)) ? 1000 : null
  const value = Number(found[1].replace(',', '.'))
  return found[2] === 'ml' ? value : value * 1000
}

const singular = (word: string) =>
  word.length > 3 && word.endsWith('s') && word !== 'sais' ? word.slice(0, -1) : word

const tokenize = (text: string): string[] =>
  fold(text)
    .replace(new RegExp(SIZE_PATTERN, 'g'), ' ')
    .replace(/\d+\s*%/g, ' ')
    // Gift vouchers differ only by their value, so keep it as a word.
    .replace(/r\$\s*(\d+)/g, ' valor$1 ')
    .replace(/tea[\s-]*tree/g, 'tea-tree')
    .replace(/ylang[\s-]*ylang/g, 'ylang')
    .split(/[^a-z0-9-]+/)
    .flatMap((word) => (word === 'tea-tree' ? [word] : word.split('-')))
    .flatMap((word) => (SYNONYMS[singular(word)] ?? singular(word)).split(' '))
    .filter((word) => word && !STOPWORDS.has(word) && !/^\d+$/.test(word))

/** Levenshtein distance, counting a swap of neighbouring letters as one typo. */
const distance = (a: string, b: string) => {
  const rows = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + cost,
      )
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1)
      }
    }
  }
  return rows[a.length][b.length]
}

/** 0–1: how well a typed word stands for a catalogue word. */
const similarity = (typed: string, word: string) => {
  if (typed === word) return 1
  if (typed.startsWith('valor')) return 0
  // Abbreviations: "lav" → "lavanda", "alec" → "alecrim".
  if (typed.length >= 3 && word.startsWith(typed)) return 0.85
  if (typed.length < 4) return 0
  const ratio = 1 - distance(typed, word) / Math.max(typed.length, word.length)
  return ratio >= 0.7 ? ratio * 0.95 : 0
}

interface Entry {
  product: ProductItem
  /** Words of the name alone, and of name plus category. */
  name: string[]
  all: string[]
  size: number | null
}

const toEntry = (product: ProductItem): Entry => {
  const name = tokenize(product.name)
  return {
    product,
    name,
    all: [...new Set([...name, ...tokenize(product.type ?? '')])],
    size: sizeOf(product.name) ?? sizeOf(product.type ?? ''),
  }
}

/** The shelf, with both hydrosol sizes counted as one. */
const kindOf = (product: ProductItem) => (product.type ?? '').split(' - ')[0]

/** Rarer words say more about which product is meant. */
const weigher = (entries: Entry[]) => {
  const count = new Map<string, number>()
  for (const entry of entries) {
    for (const word of entry.all) count.set(word, (count.get(word) ?? 0) + 1)
  }
  return (word: string) => {
    const weight = Math.log(1 + entries.length / (1 + (count.get(word) ?? 0)))
    return CATEGORIES.has(word) ? weight * 0.5 : weight
  }
}

const scoreEntry = (
  words: string[],
  size: number | null,
  entry: Entry,
  weight: (word: string) => number,
) => {
  const best = (typed: string, among: string[]) =>
    among.reduce((top, word) => Math.max(top, similarity(typed, word)), 0)

  let typedTotal = 0
  let typedFound = 0
  let identified = false
  let wrongCategory = false
  for (const word of words) {
    const found = best(word, entry.all)
    typedTotal += weight(word)
    typedFound += weight(word) * found
    if (!CATEGORIES.has(word) && found > 0) identified = true
    if (CATEGORIES.has(word) && found === 0) wrongCategory = true
  }
  // A line naming only a kind ("sabonete") identifies nothing.
  if (!identified && words.some((word) => !CATEGORIES.has(word))) return 0

  // How much of the product's own name was typed: tells "manjericão" from
  // "manjericão cravo".
  let nameTotal = 0
  let nameFound = 0
  for (const word of entry.name) {
    const found = words.reduce((top, typed) => Math.max(top, similarity(typed, word)), 0)
    const share = CATEGORIES.has(word) ? weight(word) * 0.3 : weight(word)
    nameTotal += share
    nameFound += share * found
  }

  let score =
    0.72 * (typedFound / (typedTotal || 1)) + 0.28 * (nameFound / (nameTotal || 1))

  if (wrongCategory) score -= 0.2
  if (size !== null && entry.size !== null && size !== entry.size) score -= 0.25
  // Unasked: hydrosols are 120 ml and essential oils are pure by default.
  if (size === null && entry.size === 1000) score -= 0.12
  if (!words.includes('diluicao') && entry.name.includes('diluicao')) score -= 0.15
  return score
}

/**
 * The report's title ("Itens vendidos - 12/12/26"), the table's column names
 * and its total: lines that are never a product.
 */
const isReportFurniture = (line: string) =>
  /\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/.test(line) ||
  /^(?:(?:qtd[ae]?|quant(?:idade)?|produtos?|itens|item|descricao|total)\b[\s.:|-]*)+\d*$/.test(
    fold(line).trim(),
  )

/**
 * Splits a line into the product wording and the quantity. Sizes ("5ml",
 * "1 litro") and percentages are never read as the quantity.
 */
const readQuantity = (line: string) => {
  const kept: string[] = []
  const masked = line.replace(
    /\d+(?:[.,]\d+)?\s*(?:ml\b|litros?\b|lt\b|l\b|%)|R\$\s*\d+(?:[.,]\d+)?/gi,
    (match) => `§${kept.push(match) - 1}§`,
  )
  const unit = '(?:\\s*(?:un|und|unid|unidades?|frascos?)\\b\\.?)?'
  const patterns = [
    // "Lavanda: 2", "Lavanda - 2 un", "Lavanda (2)", "Lavanda x2", "Lavanda 2"
    new RegExp(
      `(?:\\s*[:=–—\\-(\\t]\\s*|\\s+)(?:x\\s*)?(\\d+)${unit}\\s*(?:x)?\\)?\\s*$`,
      'i',
    ),
    // "2x Lavanda", "2 un Lavanda", "2 - Lavanda", "2 Lavanda"
    new RegExp(`^\\s*(\\d+)\\s*(?:x\\b)?${unit}\\s*(?:[:\\-–—]\\s*)?(?=\\D)`, 'i'),
  ]

  const restore = (text: string) =>
    text.replace(/§(\d+)§/g, (_, index) => kept[Number(index)]).trim()

  for (const pattern of patterns) {
    const found = masked.match(pattern)
    if (!found) continue
    const name = restore(masked.replace(pattern, ' '))
    if (name) return { name, quantity: Number(found[1]), quantityFound: true }
  }
  return { name: restore(masked), quantity: 1, quantityFound: false }
}

export function parseOutputReport(text: string, products: ProductItem[]): ReportLine[] {
  const entries = products.map(toEntry)
  const weight = weigher(entries)
  const lines: ReportLine[] = []
  // A heading such as "Hidrolatos 1 litro:" applies to the lines under it.
  let context: { words: string[]; size: number | null } = { words: [], size: null }

  for (const raw of text.split(/\r?\n/)) {
    const line = raw
      .replace(/^\s*(?:[-•*·–—]|\d+[.)](?=\s))\s*/, '')
      .replace(/\*/g, '')
      .trim()
    if (!line || isReportFurniture(line)) continue

    const { name, quantity, quantityFound } = readQuantity(line)
    const words = tokenize(name)
    const size = sizeOf(name)

    const headingOnly = words.every((word) => CATEGORIES.has(word))
    if (!quantityFound && headingOnly && (words.length > 0 || size !== null)) {
      context = { words, size }
      continue
    }
    if (words.length === 0) continue

    // A line that names its own kind overrides the heading above it.
    const ownKind = words.some((word) => CATEGORIES.has(word))
    const fullWords = ownKind ? words : [...new Set([...context.words, ...words])]
    const fullSize = size ?? (ownKind ? null : context.size)

    const ranked = entries
      .map((entry) => ({
        id: entry.product.id,
        kind: kindOf(entry.product),
        score: scoreEntry(fullWords, fullSize, entry, weight),
      }))
      .sort((a, b) => b.score - a.score)
      .filter((candidate) => candidate.score >= MIN_SCORE)
      .slice(0, 5)

    const [first, second] = ranked
    const status: MatchStatus = !first
      ? 'unmatched'
      : first.score >= SURE_SCORE &&
          first.score - (second?.score ?? 0) >= SURE_MARGIN &&
          // With no kind named ("imortele"), a close product of another kind
          // is just as likely.
          (fullWords.some((word) => CATEGORIES.has(word)) ||
            !ranked.some(
              (other) =>
                other.kind !== first.kind && first.score - other.score < BARE_NAME_MARGIN,
            ))
        ? 'matched'
        : 'review'

    lines.push({
      text: raw.trim(),
      quantity,
      quantityFound,
      status,
      productId: first?.id ?? null,
      suggestions: ranked.map((candidate) => candidate.id),
    })
  }

  return lines
}
