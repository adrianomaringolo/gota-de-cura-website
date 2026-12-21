'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { SITE } from '@/lib/site'

/** Bump this to show the greeting again for a new season. */
const DISMISSED_KEY = 'holiday-greeting-2026-dismissed'

export function HolidayGreetingModal() {
  const t = useTranslations('holidayGreeting')
  const [open, setOpen] = useState(false)

  useEffect(() => {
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
      // Private browsing or a blocked store — the modal just reopens next visit.
    }
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      size="sm"
      title={t('title')}
      footer={<Button onClick={close}>{t('close')}</Button>}
    >
      <p className="text-base leading-relaxed text-ink-soft">
        {t('body', { name: SITE.name })}
      </p>
    </Dialog>
  )
}
