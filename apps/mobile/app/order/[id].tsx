import { subscribeToOrderStatus } from '@sitchill/api-client';
import { CUSTOMER_STEPS, formatCAD, formatDateTime, itemDisplayName, STORE_TIME_ZONE, stepIndex, type OrderView } from '@sitchill/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { PhinLoader } from '@/components/PhinLoader';
import { Totals } from '@/components/Totals';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import { colors, fontSizes, font, s } from '@/lib/theme';

export default function OrderScreen() {
  const { id, t: token } = useLocalSearchParams<{ id: string; t: string }>();
  const { t, locale } = useI18n();
  const [order, setOrder] = useState<OrderView | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    const load = async () => {
      try {
        const o = await api.getOrder(String(id), String(token));
        if (cancelled) return;
        setOrder(o);
        if (o.status !== 'picked_up' && o.status !== 'cancelled') timer = setTimeout(load, o.status === 'pending_payment' ? 2000 : 15000);
      } catch {
        if (!cancelled) timer = setTimeout(load, 5000);
      }
    };
    void load();
    const unsubscribe = subscribeToOrderStatus(supabase, String(token), (e) =>
      setOrder((p) => (p ? { ...p, status: e.status, pickupNumber: e.pickupNumber ?? p.pickupNumber } : p)),
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
      unsubscribe();
    };
  }, [id, token]);

  if (!order || order.status === 'pending_payment') return <PhinLoader label={t('order.confirmingPayment')} />;
  const ready = order.status === 'ready';
  const current = stepIndex(order.status);

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <View
        style={[s.card, { alignItems: 'center', backgroundColor: ready ? colors.lantern[100] : colors.white, borderWidth: ready ? 3 : 0, borderColor: colors.lantern[500], shadowColor: ready ? colors.lantern[500] : colors.coffee[900], shadowOpacity: ready ? 0.8 : 0.08, shadowRadius: ready ? 24 : 12 }]}
        accessible
        accessibilityLabel={`${t('order.pickupNumber')}: ${order.pickupNumber ?? ''}`}
      >
        <Text style={[s.body, { color: colors.bamboo[700], fontFamily: font.semibold }]}>{t('order.title')}</Text>
        <Text style={s.muted}>{t('order.pickupNumber')}</Text>
        <Text style={{ fontFamily: font.display, fontSize: fontSizes.pickup * 0.8, color: colors.coffee[900], lineHeight: fontSizes.pickup }}>{order.pickupNumber}</Text>
        <Text style={s.body}>{t('order.showAtCounter')}</Text>
        <Text style={[s.body, s.bold]}>
          {order.pickupType === 'asap' || !order.pickupAt ? t('order.asapPickup') : t('order.pickupAt', { time: formatDateTime(order.pickupAt, locale, STORE_TIME_ZONE) })}
        </Text>
      </View>
      <View style={s.card} accessibilityLiveRegion="assertive">
        {ready && <Text style={[s.body, s.bold, { backgroundColor: colors.lantern[300], padding: 12, borderRadius: 12, textAlign: 'center' }]}>🏮 {t('order.readyBanner')}</Text>}
        {order.status === 'cancelled' ? (
          <Text style={s.error}>{t('order.cancelledBanner')}</Text>
        ) : (
          CUSTOMER_STEPS.map((step, i) => (
            <View key={step} style={s.row} accessibilityState={{ selected: i === current }}>
              <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: i < current ? colors.bamboo[600] : i === current ? (step === 'ready' ? colors.lantern[500] : colors.lacquer[600]) : colors.cream[200] }}>
                <Text style={{ color: i <= current ? colors.white : colors.coffee[600], fontFamily: font.bold }}>{i < current ? '✓' : i + 1}</Text>
              </View>
              <Text style={[s.body, i === current && s.bold]}>{t(`order.status.${step}`)}</Text>
            </View>
          ))
        )}
      </View>
      <View style={s.card}>
        <Text style={s.h2} accessibilityRole="header">{t('order.receipt')}</Text>
        {order.items.map((i, idx) => (
          <View key={idx} style={s.between}>
            <Text style={[s.body, { flex: 1 }]}>{i.quantity} × {itemDisplayName(i, locale).primary}</Text>
            <Text style={s.body}>{formatCAD(i.lineTotalCents, locale)}</Text>
          </View>
        ))}
        <Totals
          subtotalCents={order.subtotalCents}
          taxes={[{ code: 'GST', rateBps: order.gstRateBps, amountCents: order.gstCents }, { code: 'PST', rateBps: order.pstRateBps, amountCents: order.pstCents }]}
          totalCents={order.totalCents}
        />
      </View>
      <Button label={t('order.orderMore')} variant="secondary" onPress={() => router.replace('/menu')} />
    </ScrollView>
  );
}
