import { ApiRequestError } from '@sitchill/api-client';
import { formatCAD, itemDisplayName, MAX_LINE_QUANTITY, toLineInputs, type QuoteResponse } from '@sitchill/core';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { MenuImage } from '@/components/MenuImage';
import { Stepper } from '@/components/Stepper';
import { Totals } from '@/components/Totals';
import { UberEatsButton } from '@/components/UberEatsButton';
import { api } from '@/lib/api';
import { useCart } from '@/lib/cart';
import { errorKey } from '@/lib/errors';
import { useI18n } from '@/lib/i18n';
import { ItemName } from '@/components/ItemName';
import { Mascot } from '@/components/Mascot';
import { useTheme } from '@/lib/theme';
import { useStoreData } from '@/lib/useStoreData';

export default function Cart() {
  const { t, locale } = useI18n();
  const { c, s } = useTheme();
  const cart = useCart();
  const { settings } = useStoreData();
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify(toLineInputs(cart.lines));

  useEffect(() => {
    if (cart.lines.length === 0) return;
    let cancelled = false;
    api
      .quote({ lines: toLineInputs(cart.lines) })
      .then((q) => !cancelled && (setQuote(q), setError(null)))
      .catch((e: unknown) => !cancelled && (setQuote(null), setError(t(errorKey(e instanceof ApiRequestError ? e.code : 'generic')))));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (cart.lines.length === 0) {
    return (
      <View style={[s.screen, s.content, { alignItems: 'stretch' }]}>
        <View style={{ alignItems: 'center', gap: 8, paddingVertical: 16 }}>
          <Mascot mood="sleepy" size={120} />
          <Text style={[s.h2, { textAlign: 'center' }]}>{t('cart.emptyFun')}</Text>
        </View>
        <Button label={t('cart.browse')} onPress={() => router.push('/menu')} />
        {settings && <UberEatsButton url={settings.uberEatsUrl} />}
      </View>
    );
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      {cart.lines.map((l, i) => {
        const name = itemDisplayName(l.snapshot, locale);
        const unit = quote?.lines[i]?.unitPriceCents ?? l.snapshot.unitPriceCents;
        return (
          <View key={l.key} style={[s.card, { flexDirection: 'row', gap: 12 }]}>
            <MenuImage url={l.snapshot.imageUrl} size={64} />
            <View style={{ flex: 1, gap: 4 }}>
              <View style={[s.between, { alignItems: 'flex-start' }]}>
                <ItemName name={name} />
                <Text style={s.price}>{formatCAD(unit * l.quantity, locale)}</Text>
              </View>
              <Text style={s.muted}>{l.snapshot.selectionSummary[locale]}</Text>
              {l.note ? <Text style={s.muted}>“{l.note}”</Text> : null}
              <View style={s.between}>
                <Stepper value={l.quantity} min={1} max={MAX_LINE_QUANTITY} onChange={(q) => cart.update(l.key, q)} />
                <Pressable accessibilityRole="button" onPress={() => cart.remove(l.key)} style={{ minHeight: 44, justifyContent: 'center' }}>
                  <Text style={[s.body, s.bold, { color: c.primaryInk }]}>{t('cart.remove', { name: name.primary })}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        );
      })}
      {error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
      {quote && (
        <View style={s.card}>
          <Totals subtotalCents={quote.totals.subtotalCents} taxes={quote.totals.taxes} totalCents={quote.totals.totalCents} />
          <Text style={s.muted}>{t('cart.confirmedByCafe')}</Text>
        </View>
      )}
      <Button label={t('cart.checkout')} disabled={!quote} onPress={() => router.push('/checkout')} />
      <Text style={s.muted}>{t('cart.orDelivery')}</Text>
      {settings && <UberEatsButton url={settings.uberEatsUrl} />}
    </ScrollView>
  );
}
