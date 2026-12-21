'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/site/Section'
import { EmptyState, Spinner } from '@/components/ui/Feedback'
import { Dialog } from '@/components/ui/Dialog'
import { Input, Textarea } from '@/components/ui/Field'
import { Link } from '@/i18n/navigation'
import { useCart } from '@/lib/cart-context'
import { formatCurrency, maskPhone } from '@/lib/format'
import { typeDisplayName } from '@/lib/product-types'
import { cartLineName } from '@/lib/products'
import { SITE } from '@/lib/site'
import type { ContactInfo, Coupon, DeliveryInfo } from '@/lib/types'
import { couponDiscount, OrdersService } from '@/services/orders'
import { CartLines } from './CartLines'
import { CouponBox } from './CouponBox'
import { DeliveryStep } from './DeliveryStep'
import { Stepper } from './Stepper'

function VacationNotice() {
  const t = useTranslations('checkout')
  return (
    <div
      role="note"
      className="flex items-start gap-4 rounded-2xl border border-warning/30 bg-warning-tint p-5"
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-warning text-white">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
        </svg>
      </span>
      <div>
        <p className="font-semibold text-ink">{t('vacationNoticeTitle')}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">
          {t('vacationNotice')}
        </p>
      </div>
    </div>
  )
}

type Step = 'items' | 'contact' | 'delivery' | 'review' | 'saving' | 'done'

const stepIndex: Record<Step, number> = {
  items: 0,
  contact: 1,
  delivery: 2,
  review: 3,
  saving: 3,
  done: 3,
}

export function CartFlow() {
  const t = useTranslations('checkout')
  const locale = useLocale()
  const money = (value: number) => formatCurrency(value, locale)
  const { items, total, count, ready, clear } = useCart()
  const [step, setStep] = useState<Step>('items')
  const [contact, setContact] = useState<ContactInfo | null>(null)
  const [delivery, setDelivery] = useState<DeliveryInfo | null>(null)
  const [coupon, setCoupon] = useState<Coupon | undefined>()
  const [orderNumber, setOrderNumber] = useState<number | null>(null)
  const [orderRef, setOrderRef] = useState<string | null>(null)
  const [confirmContactOpen, setConfirmContactOpen] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ContactInfo>({
    defaultValues: contact ?? { preferredContact: 'whatsapp' },
  })
  const preferredContact = watch('preferredContact')

  const viaEmail = contact?.preferredContact === 'email'
  const contactValue = contact ? (viaEmail ? contact.email : contact.phone) : ''

  const discount = couponDiscount(total, coupon)
  const payable = Math.max(0, total - discount)

  const submitOrder = async () => {
    if (!contact || !delivery) return
    setStep('saving')
    try {
      const { orderNumber: number, orderRef: ref } = await OrdersService.saveOrder(
        { items: items.filter((item) => item.amount > 0) },
        contact,
        delivery,
        coupon,
        locale,
      )
      setOrderNumber(number)
      setOrderRef(ref)
      clear()
      setStep('done')
    } catch (error) {
      console.error(error)
      toast.error(t('sendError'))
      setStep('review')
    }
  }

  if (!ready) {
    return (
      <Container className="grid min-h-[60vh] place-items-center pt-32 pb-20">
        <Spinner className="text-brand" />
      </Container>
    )
  }

  if (step === 'done') {
    return (
      <Container className="max-w-2xl pt-32 pb-24 lg:pt-40">
        <div className="mb-6">
          <VacationNotice />
        </div>
        <div className="rounded-2xl border border-line bg-surface p-8 text-center sm:p-12">
          <p className="font-display text-2xl font-semibold text-ink">
            {t('sent')}
            {orderNumber !== null && <span className="text-brand"> #{orderNumber}</span>}
          </p>
          <p className="mx-auto mt-4 max-w-[46ch] text-base leading-relaxed text-ink-soft">
            {contact?.email ? t('sentByEmail') : t('received')}{' '}
            {t('sentNext', { name: SITE.name })}
          </p>

          {orderRef && (
            <div className="mt-6">
              <p className="mx-auto max-w-[46ch] text-sm text-ink-muted">
                {t('trackHint')}
              </p>
              <ButtonLink
                href={`/pedidos/${orderRef}`}
                variant="outline"
                className="mt-3"
              >
                {t('track')}
              </ButtonLink>
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/#catalogo">{t('backToCatalog')}</ButtonLink>
            <ButtonLink href="/depoimento" variant="outline">
              {t('testimony')}
            </ButtonLink>
          </div>
        </div>
      </Container>
    )
  }

  if (count === 0) {
    return (
      <Container className="max-w-2xl pt-32 pb-24 lg:pt-40">
        <h1 className="mb-8 text-3xl font-semibold text-ink">{t('title')}</h1>
        <EmptyState
          title={t('emptyTitle')}
          action={<ButtonLink href="/#catalogo">{t('seeCatalog')}</ButtonLink>}
        >
          {t('emptyBody')}
        </EmptyState>
      </Container>
    )
  }

  return (
    <Container className="max-w-4xl pt-32 pb-24 lg:pt-40">
      <h1 className="text-3xl font-semibold text-ink">{t('title')}</h1>
      <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-ink-soft">
        {t('intro')}
      </p>

      <div className="mt-8 border-y border-line py-4">
        <Stepper current={stepIndex[step]} />
      </div>

      {step === 'items' && (
        <section className="mt-10">
          <div className="mb-6">
            <VacationNotice />
          </div>
          <CartLines />

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/#catalogo"
              className="text-sm font-medium text-brand underline decoration-brand/30 underline-offset-4 transition-colors hover:decoration-brand"
            >
              {t('keepShopping')}
            </Link>
            <p className="font-display text-2xl font-semibold text-ink tabular-nums">
              {t('total')} {money(total)}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-end gap-3">
            <Button
              variant="ghost"
              onClick={() => {
                clear()
                toast.success(t('emptied'))
              }}
            >
              {t('empty')}
            </Button>
            <Button size="lg" onClick={() => setStep('contact')}>
              {t('fillDetails')}
            </Button>
          </div>
        </section>
      )}

      {step === 'contact' && (
        <form
          className="mt-10"
          onSubmit={handleSubmit((data) => {
            setContact(data)
            setStep('delivery')
          })}
          noValidate
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label={t('name')}
              required
              autoComplete="name"
              error={errors.name && t('nameError')}
              className="sm:col-span-2"
              {...register('name', { required: true, minLength: 3 })}
            />
            <Input
              label={t('phone')}
              required
              inputMode="tel"
              autoComplete="tel"
              placeholder="(19) 99999-9999"
              hint={t('phoneHint')}
              error={errors.phone && t('phoneError')}
              {...register('phone', {
                required: true,
                pattern: /^\(\d{2}\)\s\d{4,5}-\d{4}$/,
                onChange: (event) => setValue('phone', maskPhone(event.target.value)),
              })}
            />
            <p className="-mt-2 rounded-lg bg-warning-tint px-3 py-2 text-sm font-medium text-ink sm:hidden">
              {t('phoneDddNote')}
            </p>
            <Input
              label={t('email')}
              required={preferredContact === 'email'}
              type="email"
              autoComplete="email"
              error={errors.email && t('emailError')}
              {...register('email', {
                pattern: /^\S+@\S+\.\S+$/,
                validate: (value, form) =>
                  form.preferredContact !== 'email' || Boolean(value?.trim()),
              })}
            />
            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-medium text-ink">
                {t('preferredContact')}
              </legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {(['whatsapp', 'email'] as const).map((channel) => (
                  <label key={channel} className="cursor-pointer">
                    <input
                      type="radio"
                      value={channel}
                      className="peer sr-only"
                      {...register('preferredContact')}
                    />
                    <span className="flex items-center gap-3 rounded-xl border-2 border-line bg-surface px-4 py-3 transition-colors hover:border-brand/40 peer-checked:border-brand peer-checked:bg-brand-tint peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-lift">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft/60 text-brand">
                        {channel === 'whatsapp' ? (
                          <svg
                            viewBox="0 0 24 24"
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 18.8L4 20z" />
                            <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .7a3 3 0 0 1-1.7-1.7l.7-1-1-2L9 9.5z" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <rect x="3" y="5" width="18" height="14" rx="2" />
                            <path d="m4 7 8 6 8-6" />
                          </svg>
                        )}
                      </span>
                      <span className="text-base font-medium text-ink">
                        {channel === 'whatsapp' ? 'WhatsApp' : t('email')}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Textarea
              label={t('notes')}
              rows={4}
              className="sm:col-span-2"
              placeholder={t('notesPlaceholder')}
              {...register('observations')}
            />
          </div>

          <div className="mt-8 flex flex-wrap justify-between gap-3">
            <Button type="button" variant="ghost" onClick={() => setStep('items')}>
              {t('backToProducts')}
            </Button>
            <Button type="submit" size="lg">
              {t('fillDelivery')}
            </Button>
          </div>
        </form>
      )}

      {step === 'delivery' && (
        <DeliveryStep
          initial={delivery}
          onBack={() => setStep('contact')}
          onSubmit={(value) => {
            setDelivery(value)
            setStep('review')
          }}
        />
      )}

      {(step === 'review' || step === 'saving') && contact && delivery && (
        <section className="mt-10 space-y-8">
          <div className="rounded-2xl border-2 border-brand bg-brand-tint p-6 text-center">
            <p className="text-sm font-medium text-ink-soft">
              {viaEmail ? t('contactBigEmail') : t('contactBigWhatsapp')}
            </p>
            <p className="mt-2 font-display text-3xl font-semibold break-words text-ink sm:text-4xl">
              {contactValue}
            </p>
            <button
              type="button"
              onClick={() => setStep('contact')}
              className="mt-3 text-sm font-medium text-brand underline decoration-brand/30 underline-offset-4 transition-colors hover:decoration-brand"
            >
              {t('edit')}
            </button>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-ink">
                {t('yourDetails')}
              </h2>
              <button
                type="button"
                onClick={() => setStep('contact')}
                className="text-sm font-medium text-brand underline decoration-brand/30 underline-offset-4 transition-colors hover:decoration-brand"
              >
                {t('edit')}
              </button>
            </div>
            <dl className="mt-4 grid gap-x-8 gap-y-2 text-base sm:grid-cols-2">
              {[
                [t('summaryName'), contact.name],
                [t('summaryPhone'), contact.phone],
                [t('email'), contact.email || '—'],
                [
                  t('preferredContact'),
                  contact.preferredContact === 'email' ? t('email') : 'WhatsApp',
                ],
                [t('notes'), contact.observations || '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-2">
                  <dt className="shrink-0 text-ink-muted">{label}:</dt>
                  <dd className="min-w-0 break-words text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-ink">
                {t('delivery')}
              </h2>
              <button
                type="button"
                onClick={() => setStep('delivery')}
                className="text-sm font-medium text-brand underline decoration-brand/30 underline-offset-4 transition-colors hover:decoration-brand"
              >
                {t('edit')}
              </button>
            </div>
            {delivery.method === 'pickup' ? (
              <div className="mt-4 text-base">
                <p className="font-medium text-ink">{t('summaryPickup')}</p>
                <p className="text-ink-soft">{SITE.store.address}</p>
              </div>
            ) : (
              <div className="mt-4 text-base">
                <p className="font-medium text-ink">{t('summaryShipping')}</p>
                <p className="text-ink-soft">
                  {delivery.street}, {delivery.number}
                  {delivery.complement ? ` — ${delivery.complement}` : ''}
                </p>
                <p className="text-ink-soft">
                  {delivery.neighborhood} · {delivery.city}/{delivery.state} · CEP{' '}
                  {delivery.zipcode}
                </p>
                <p className="text-ink-soft">CPF {delivery.cpf}</p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="font-display text-xl font-semibold text-ink">
              {t('products')}
            </h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {items
                .filter((item) => item.amount > 0)
                .map((item) => (
                  <li key={item.id} className="flex items-baseline gap-4 py-3">
                    <span className="w-10 shrink-0 text-right font-semibold text-ink tabular-nums">
                      {item.amount}×
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="text-ink">{cartLineName(item, locale)}</span>
                      <span className="block text-sm text-ink-muted">
                        {typeDisplayName(item.type, locale)}
                      </span>
                    </span>
                    <span className="shrink-0 font-medium text-ink tabular-nums">
                      {money(item.price * item.amount)}
                    </span>
                  </li>
                ))}
            </ul>

            <div className="mt-6">
              <CouponBox applied={coupon} onApply={setCoupon} />
            </div>

            <dl className="mt-6 space-y-2 border-t border-line pt-4 text-base">
              <div className="flex justify-between">
                <dt className="text-ink-soft">{t('subtotal')}</dt>
                <dd className="text-ink tabular-nums">{money(total)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-positive">
                  <dt>
                    {t('discount')}
                    {coupon?.discountType === 'percentage' && ` (${coupon.discount}%)`}
                  </dt>
                  <dd className="tabular-nums">− {money(discount)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="font-display text-lg font-semibold text-ink">
                  {t('total')}
                </dt>
                <dd className="font-display text-2xl font-semibold text-ink tabular-nums">
                  {money(payable)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-sm text-ink-muted">{t('shipping')}</p>
          </div>

          <div
            role="note"
            className="flex items-start gap-4 rounded-2xl border border-warning/30 bg-warning-tint p-5"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-warning text-white">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7.5V12l3 2" />
              </svg>
            </span>
            <div>
              <p className="font-semibold text-ink">{t('contactNoticeTitle')}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                {t('contactNotice', { name: SITE.name })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setStep('delivery')}
              disabled={step === 'saving'}
            >
              {t('back')}
            </Button>
            <Button
              size="lg"
              onClick={() => setConfirmContactOpen(true)}
              disabled={step === 'saving'}
            >
              {step === 'saving' ? (
                <>
                  <Spinner className="h-4 w-4" /> {t('sending')}
                </>
              ) : (
                t('confirm')
              )}
            </Button>
          </div>
        </section>
      )}

      <Dialog
        open={confirmContactOpen}
        onClose={() => setConfirmContactOpen(false)}
        title={t('confirmContactTitle')}
        size="sm"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setConfirmContactOpen(false)
                setStep('contact')
              }}
            >
              {t('confirmContactNo')}
            </Button>
            <Button
              onClick={() => {
                setConfirmContactOpen(false)
                void submitOrder()
              }}
            >
              {t('confirmContactYes')}
            </Button>
          </>
        }
      >
        <p className="text-base text-ink-soft">
          {viaEmail ? t('confirmContactEmail') : t('confirmContactWhatsapp')}
        </p>
        <p className="mt-3 font-display text-3xl font-semibold break-words text-ink">
          {contactValue}
        </p>
      </Dialog>
    </Container>
  )
}
