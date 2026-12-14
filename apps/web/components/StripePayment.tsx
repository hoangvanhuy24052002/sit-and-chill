'use client';

import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe, type StripeElementLocale } from '@stripe/stripe-js';
import { colors } from '@sitchill/ui';
import { formatCAD } from '@sitchill/core';
import { useMemo, useState } from 'react';
import { useI18n } from '@/lib/i18n/client';

const STRIPE_LOCALE: Record<string, StripeElementLocale> = { en: 'en', fr: 'fr-CA', vi: 'vi' };

function PayForm({ totalCents, returnUrl, onPaid }: { totalCents: number; returnUrl: string; onPaid: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const { t, locale } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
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
      }}
    >
      {/* Cards, Apple Pay and Google Pay (wallets appear when the device supports them). */}
      <PaymentElement options={{ layout: 'tabs', wallets: { applePay: 'auto', googlePay: 'auto' } }} />
      {error && (
        <p role="alert" className="rounded-md bg-lacquer-100 p-3 font-semibold text-lacquer-700">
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
  const stripePromise = useMemo(() => loadStripe(props.publishableKey), [props.publishableKey]);
  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret: props.clientSecret,
        locale: STRIPE_LOCALE[locale] ?? 'auto',
        appearance: {
          theme: 'stripe',
          variables: {
            colorPrimary: colors.lacquer[600],
            colorText: colors.coffee[900],
            colorBackground: colors.white,
            borderRadius: '12px',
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
