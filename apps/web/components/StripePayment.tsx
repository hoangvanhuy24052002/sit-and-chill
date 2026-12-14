'use client';

import { Elements, ExpressCheckoutElement, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe, type StripeElementLocale } from '@stripe/stripe-js';
import { themes } from '@sitchill/ui';
import { formatCAD } from '@sitchill/core';
import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n/client';

const STRIPE_LOCALE: Record<string, StripeElementLocale> = { en: 'en', fr: 'fr-CA', vi: 'vi' };

function PayForm({ totalCents, returnUrl, onPaid }: { totalCents: number; returnUrl: string; onPaid: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const { t, locale } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [walletReady, setWalletReady] = useState(false);

  const confirm = async () => {
    if (!stripe || !elements) return;
    setBusy(true);
    setError(null);
    const result = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl },
      redirect: 'if_required',
    });
    if (result.error) {
      setError(result.error.message ?? t('checkout.paymentFailed'));
      setBusy(false);
    } else {
      onPaid();
    }
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void confirm();
      }}
    >
      {/* Apple Pay / Google Pay first (shown only when the device supports them)… */}
      <div className={walletReady ? 'space-y-2' : 'hidden'}>
        <p className="font-bold">{t('checkout.express')}</p>
        <ExpressCheckoutElement
          options={{
            buttonHeight: 52,
            buttonType: { applePay: 'buy', googlePay: 'buy' },
            paymentMethods: { applePay: 'always', googlePay: 'always', link: 'never', amazonPay: 'never', paypal: 'never' },
          }}
          onReady={({ availablePaymentMethods }) => setWalletReady(Boolean(availablePaymentMethods))}
          onConfirm={() => void confirm()}
        />
        <p className="pt-2 text-center text-sm font-semibold text-muted">{t('checkout.orCard')}</p>
      </div>
      {/* …then the card form (wallets are not repeated here). */}
      <PaymentElement options={{ layout: 'tabs', wallets: { applePay: 'never', googlePay: 'never' } }} />
      {error && (
        <p role="alert" className="rounded-md bg-primary-soft p-3 font-semibold text-primary-ink">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full text-lg" disabled={!stripe || busy}>
        {busy ? t('checkout.processing') : t('checkout.pay', { amount: formatCAD(totalCents, locale) })}
      </button>
    </form>
  );
}

export function StripePayment(props: {
  clientSecret: string;
  publishableKey: string;
  totalCents: number;
  returnUrl: string;
  onPaid: () => void;
}) {
  const { locale } = useI18n();
  const [night, setNight] = useState(false);
  useEffect(() => setNight(document.documentElement.dataset.theme === 'night'), []);
  const c = night ? themes.night : themes.light;
  const stripePromise = useMemo(() => loadStripe(props.publishableKey), [props.publishableKey]);
  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret: props.clientSecret,
        locale: STRIPE_LOCALE[locale] ?? 'auto',
        appearance: {
          theme: night ? 'night' : 'stripe',
          variables: {
            colorPrimary: c.primary,
            colorText: c.ink,
            colorBackground: c.surface,
            colorDanger: c.primaryInk,
            borderRadius: '14px',
            fontFamily: 'Be Vietnam Pro, system-ui, sans-serif',
          },
        },
        fonts: [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600&display=swap' }],
      }}
    >
      <PayForm totalCents={props.totalCents} returnUrl={props.returnUrl} onPaid={props.onPaid} />
    </Elements>
  );
}
