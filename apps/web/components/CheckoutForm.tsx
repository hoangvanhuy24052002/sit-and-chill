'use client';

import { ApiRequestError } from '@sitchill/api-client';
import {
  formatCAD,
  formatDateTime,
  itemDisplayName,
  STORE_TIME_ZONE,
  toLineInputs,
  type CheckoutResponse,
  type PickupSlotsResponse,
} from '@sitchill/core';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { api } from '@/lib/api/client';
import { useCart } from '@/lib/cart/CartProvider';
import { useI18n } from '@/lib/i18n/client';
import { errorKey, useQuote } from '@/lib/useQuote';
import { PhinLoader } from './PhinLoader';
import { StripePayment } from './StripePayment';
import { TotalsTable } from './TotalsTable';

type FieldErrors = Partial<Record<'name' | 'email' | 'phone' | 'slot', string>>;

export function CheckoutForm({ user }: { user: { email: string; name: string } | null }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const cart = useCart();
  const ids = { name: useId(), email: useId(), phone: useId(), notes: useId(), slot: useId(), marketing: useId() };
  const { quote, error: quoteError } = useQuote(cart.lines, cart.hydrated);

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');
  const [marketing, setMarketing] = useState(false); // CASL: never pre-checked
  const [notes, setNotes] = useState('');
  const [pickupType, setPickupType] = useState<'asap' | 'scheduled'>('asap');
  const [slot, setSlot] = useState('');
  const [slots, setSlots] = useState<PickupSlotsResponse | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkout, setCheckout] = useState<CheckoutResponse | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    api
      .pickupSlots()
      .then((s) => {
        setSlots(s);
        if (!s.asapAvailable) setPickupType('scheduled');
        if (s.slots[0]) setSlot(s.slots[0]);
      })
      .catch(() => setSlots({ isOpen: false, paused: false, pauseMessage: '', asapAvailable: false, leadMinutes: 10, slots: [] }));
  }, []);

  if (!cart.hydrated) return <PhinLoader label={t('a11y.loading')} />;
  if (cart.lines.length === 0 && !checkout) {
    return (
      <div className="card space-y-4 p-8 text-center">
        <p className="text-lg">{t('cart.empty')}</p>
        <Link href="/menu" className="btn btn-primary">
          {t('cart.browse')}
        </Link>
      </div>
    );
  }

  const orderUrl = (c: CheckoutResponse) => `/order/${c.orderId}?t=${c.token}`;
  const onPaid = (c: CheckoutResponse) => {
    cart.clear();
    router.push(orderUrl(c));
  };

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!name.trim()) errs.name = t('errors.VALIDATION');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = t('errors.VALIDATION');
    if (phone && !/^[+\d\s().-]{0,30}$/.test(phone)) errs.phone = t('errors.VALIDATION');
    if (pickupType === 'scheduled' && !slot) errs.slot = t('checkout.noSlots');
    return errs;
  };

  const submit = async () => {
    const errs = validate();
    setFieldErrors(errs);
    setFormError(null);
    if (Object.keys(errs).length > 0) {
      document.getElementById(ids[Object.keys(errs)[0] as keyof FieldErrors])?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.checkout({
        lines: toLineInputs(cart.lines),
        customer: {
          name: name.trim(),
          email: email.trim(),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
          marketingOptIn: marketing,
        },
        pickup: pickupType === 'asap' ? { type: 'asap' } : { type: 'scheduled', at: slot },
        locale,
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
      setCheckout(res);
    } catch (err) {
      setFormError(t(errorKey(err instanceof ApiRequestError ? err.code : 'generic')));
    } finally {
      setSubmitting(false);
    }
  };

  const paused = slots?.paused ?? false;
  const totals = checkout?.totals ?? quote?.totals;

  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-extrabold">{t('checkout.title')}</h1>
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="space-y-6">
          {!checkout ? (
            <form
              noValidate
              className="card space-y-6 p-5"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <p className="text-sm text-muted">
                {user ? (
                  t('checkout.signedInAs', { email: user.email })
                ) : (
                  <>
                    {t('checkout.guest')}{' '}
                    <Link href="/account?next=/checkout" className="font-semibold text-blue-ink underline">
                      {t('checkout.signInPrompt')}
                    </Link>
                  </>
                )}
              </p>

              <fieldset className="space-y-4">
                <legend className="mb-2 text-xl font-bold">{t('checkout.contact')}</legend>
                {(
                  [
                    ['name', t('checkout.name'), name, setName, 'text', 'name', true],
                    ['email', t('checkout.email'), email, setEmail, 'email', 'email', true],
                    ['phone', t('checkout.phone'), phone, setPhone, 'tel', 'tel', false],
                  ] as const
                ).map(([key, label, value, set, type, autoComplete, required]) => (
                  <div key={key}>
                    <label htmlFor={ids[key]} className="label">
                      {label} {!required && <span className="font-normal text-muted">({t('common.optional')})</span>}
                    </label>
                    <input
                      id={ids[key]}
                      name={key}
                      type={type}
                      autoComplete={autoComplete}
                      required={required}
                      className="field"
                      value={value}
                      onChange={(e) => set(e.target.value)}
                      aria-invalid={fieldErrors[key] ? true : undefined}
                      aria-describedby={fieldErrors[key] ? `${ids[key]}-err` : undefined}
                    />
                    {fieldErrors[key] && (
                      <p id={`${ids[key]}-err`} className="mt-1 text-sm font-semibold text-primary-ink">
                        {fieldErrors[key]}
                      </p>
                    )}
                  </div>
                ))}
                <div className="flex items-start gap-3">
                  <input
                    id={ids.marketing}
                    type="checkbox"
                    className="mt-1 h-5 w-5 shrink-0 accent-primary"
                    checked={marketing}
                    onChange={(e) => setMarketing(e.target.checked)}
                  />
                  <label htmlFor={ids.marketing} className="text-sm">
                    {t('checkout.marketing')}
                  </label>
                </div>
              </fieldset>

              <fieldset className="space-y-3">
                <legend className="mb-2 text-xl font-bold">{t('checkout.pickup')}</legend>
                {!slots ? (
                  <PhinLoader label={t('a11y.loading')} size={48} />
                ) : paused ? (
                  <p role="alert" className="rounded-md bg-mango-soft p-3 font-semibold">
                    {t('checkout.paused')}
                    {slots.pauseMessage && <span className="mt-1 block font-normal">{slots.pauseMessage}</span>}
                  </p>
                ) : (
                  <>
                    {!slots.isOpen && <p className="text-muted">{t('checkout.storeClosed')}</p>}
                    <label className="flex min-h-[44px] items-center gap-3">
                      <input
                        type="radio"
                        name="pickupType"
                        className="h-5 w-5 accent-primary"
                        checked={pickupType === 'asap'}
                        disabled={!slots.asapAvailable}
                        onChange={() => setPickupType('asap')}
                      />
                      {t('checkout.asap', { minutes: slots.leadMinutes })}
                    </label>
                    <label className="flex min-h-[44px] items-center gap-3">
                      <input
                        type="radio"
                        name="pickupType"
                        className="h-5 w-5 accent-primary"
                        checked={pickupType === 'scheduled'}
                        disabled={slots.slots.length === 0}
                        onChange={() => setPickupType('scheduled')}
                      />
                      {t('checkout.scheduled')}
                    </label>
                    {pickupType === 'scheduled' && (
                      <div>
                        <label htmlFor={ids.slot} className="label">
                          {t('checkout.selectSlot')}
                        </label>
                        {slots.slots.length === 0 ? (
                          <p id={ids.slot}>{t('checkout.noSlots')}</p>
                        ) : (
                          <select id={ids.slot} className="field" value={slot} onChange={(e) => setSlot(e.target.value)}>
                            {slots.slots.map((s) => (
                              <option key={s} value={s}>
                                {formatDateTime(s, locale, STORE_TIME_ZONE)}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    )}
                  </>
                )}
              </fieldset>

              <div>
                <label htmlFor={ids.notes} className="label">
                  {t('checkout.notes')} <span className="font-normal text-muted">({t('common.optional')})</span>
                </label>
                <textarea id={ids.notes} className="field" rows={2} maxLength={280} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>

              <p className="text-sm text-muted">
                {t('checkout.privacyNote')}{' '}
                <Link href="/privacy" className="font-semibold text-blue-ink underline">
                  {t('checkout.privacyLink')}
                </Link>
              </p>

              {formError && (
                <p role="alert" className="rounded-md bg-primary-soft p-3 font-semibold text-primary-ink">
                  {formError}
                </p>
              )}
              <button
                type="submit"
                className="btn btn-primary w-full text-lg"
                disabled={submitting || paused || !quote || (pickupType === 'scheduled' && !slot)}
                data-testid="continue-to-payment"
              >
                {submitting ? t('checkout.processing') : t('checkout.continueToPayment')}
              </button>
            </form>
          ) : (
            <section className="card space-y-4 p-5" aria-labelledby="pay-heading">
              <h2 id="pay-heading" className="text-2xl font-bold">
                {t('checkout.payment')}
              </h2>
              {checkout.payment.mode === 'stripe' ? (
                <StripePayment
                  clientSecret={checkout.payment.clientSecret}
                  publishableKey={checkout.payment.publishableKey}
                  totalCents={checkout.totals.totalCents}
                  returnUrl={`${window.location.origin}${orderUrl(checkout)}`}
                  onPaid={() => onPaid(checkout)}
                />
              ) : (
                <div className="space-y-3">
                  <p className="rounded-md bg-mango-soft p-3 text-sm font-semibold">{t('checkout.testMode')}</p>
                  {formError && (
                    <p role="alert" className="rounded-md bg-primary-soft p-3 font-semibold text-primary-ink">
                      {formError}
                    </p>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary w-full text-lg"
                    disabled={paying}
                    data-testid="mock-pay"
                    onClick={async () => {
                      setPaying(true);
                      try {
                        await api.simulatePayment(checkout.orderId, checkout.token);
                        onPaid(checkout);
                      } catch {
                        setFormError(t('checkout.paymentFailed'));
                        setPaying(false);
                      }
                    }}
                  >
                    {paying ? t('checkout.processing') : t('checkout.mockPay', { amount: formatCAD(checkout.totals.totalCents, locale) })}
                  </button>
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="card h-fit space-y-3 p-5" aria-labelledby="checkout-summary">
          <h2 id="checkout-summary" className="text-2xl font-bold">
            {t('checkout.summary')}
          </h2>
          <ul className="space-y-1 text-sm">
            {cart.lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-2">
                <span>
                  {l.quantity} ×{' '}
                  <span lang={itemDisplayName(l.snapshot, locale).primaryLang} className="font-semibold">
                    {itemDisplayName(l.snapshot, locale).primary}
                  </span>
                </span>
                <span className="shrink-0 font-semibold">{formatCAD(l.snapshot.unitPriceCents * l.quantity, locale)}</span>
              </li>
            ))}
          </ul>
          {quoteError && (
            <p role="alert" className="rounded-md bg-primary-soft p-3 font-semibold text-primary-ink">
              {t(errorKey(quoteError.code))}
            </p>
          )}
          {totals ? <TotalsTable totals={totals} locale={locale} t={t} /> : <PhinLoader label={t('a11y.loading')} size={48} />}
        </aside>
      </div>
    </div>
  );
}
