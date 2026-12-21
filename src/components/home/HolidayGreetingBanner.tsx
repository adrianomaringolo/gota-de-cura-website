'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { SITE } from '@/lib/site'

/** Bump this to show the greeting again for a new season. */
const DISMISSED_KEY = 'holiday-greeting-2026-dismissed'

/** The greeting stops showing once the new year has started. */
const SHOW_UNTIL = new Date(2027, 0, 1)

export function HolidayGreetingBanner() {
  const t = useTranslations('holidayGreeting')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (new Date() >= SHOW_UNTIL) return
    try {
      if (!localStorage.getItem(DISMISSED_KEY)) setOpen(true)
    } catch {
      setOpen(true)
    }
  }, [])

  const close = () => {
    setOpen(false)
    try {
      localStorage.setItem(DISMISSED_KEY, '1')
    } catch {
      // Private browsing or a blocked store — the banner just reopens next visit.
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-x-0 top-18 z-[15] border-b border-warning/30 bg-warning-tint">
      <div className="mx-auto flex max-w-[86rem] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
        <p className="text-sm leading-snug text-ink">
          <strong className="font-semibold">{t('title')}</strong>{' '}
          {t('body', { name: SITE.name })}
        </p>
        <button
          type="button"
          onClick={close}
          aria-label={t('close')}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-black/5 hover:text-ink"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>
  )
}
