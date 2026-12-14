import { fetchItemsByIds, subscribeToOrderStatus } from '@sitchill/api-client';
import { CUSTOMER_STEPS, formatCAD, formatDateTime, itemDisplayName, STORE_TIME_ZONE, stepIndex, type OrderView } from '@sitchill/core';
import * as Sharing from 'expo-sharing';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, Share, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { Button } from '@/components/Button';
import { Confetti } from '@/components/Confetti';
import { ItemName } from '@/components/ItemName';
import { Mascot } from '@/components/Mascot';
import { MenuImage } from '@/components/MenuImage';
import { PhinLoader } from '@/components/PhinLoader';
import { Totals } from '@/components/Totals';
import { api } from '@/lib/api';
import { env } from '@/lib/env';
import { haptic } from '@/lib/haptics';
import { useI18n } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import { font, fontSizes, radii, useTheme } from '@/lib/theme';

export default function OrderScreen() {
  const { id, t: token } = useLocalSearchParams<{ id: string; t: string }>();
  const { t, locale } = useI18n();
  const { c, s, mode } = useTheme();
  const [order, setOrder] = useState<OrderView | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const shareCard = useRef<ComponentRef<typeof View>>(null);
  const wasReady = useRef(false);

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

  const ready = order?.status === 'ready';
  const firstItemId = order?.items.find((i) => i.menuItemId)?.menuItemId ?? null;

  // Picture of the first drink for the share card.
  useEffect(() => {
    if (!firstItemId) return;
    fetchItemsByIds(supabase, [firstItemId], env.storeId).then((items) => setImageUrl(items[0]?.imageUrl ?? null), () => undefined);
  }, [firstItemId]);

  // A happy buzz once when the order turns Ready.
  useEffect(() => {
    if (ready && !wasReady.current) haptic.success();
    wasReady.current = ready;
  }, [ready]);

  if (!order || order.status === 'pending_payment') return <PhinLoader label={t('order.confirmingPayment')} />;
  const current = stepIndex(order.status);
  const first = order.items[0];
  const firstName = first ? itemDisplayName(first, locale) : null;

  const share = async () => {
    const text = t('order.shareText', { name: firstName?.primary ?? 'Sit&Chill' });
    try {
      if (shareCard.current && (await Sharing.isAvailableAsync())) {
        const uri = await captureRef(shareCard, { format: 'png', quality: 1 });
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: text, UTI: 'public.png' });
      } else {
        await Share.share({ message: text });
      }
    } catch {
      setShareMsg(t('errors.generic'));
    }
  };

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={s.content}>
        <View
          ref={shareCard}
          collapsable={false}
          style={[
            s.card,
            {
              alignItems: 'center',
              backgroundColor: ready ? c.mangoSoft : c.surface,
              borderWidth: ready ? 3 : s.card.borderWidth,
              borderColor: ready ? c.glow : c.line,
              shadowColor: ready ? c.glow : s.card.shadowColor,
              shadowOpacity: ready ? 0.9 : s.card.shadowOpacity,
              shadowRadius: ready ? 28 : 14,
              elevation: ready ? 12 : s.card.elevation,
            },
          ]}
          accessible
          accessibilityLabel={`${t('order.pickupNumber')}: ${order.pickupNumber ?? ''}`}
        >
          <Mascot mood={ready ? 'wink' : 'happy'} size={90} />
          <Text testID="order-headline" accessibilityRole="header" style={[s.h2, { textAlign: 'center', color: ready ? c.ink : c.successInk }]}>
            {ready ? t('order.readyFun') : t('order.brewing')}
          </Text>
          <Text style={s.muted}>{t('order.pickupNumber')}</Text>
          <Text
            testID="pickup-number"
            maxFontSizeMultiplier={1.3}
            style={{
              fontFamily: font.display,
              fontSize: fontSizes.pickup,
              lineHeight: fontSizes.pickup * 1.1,
              color: mode === 'night' ? c.mango : c.ink,
              textShadowColor: mode === 'night' ? c.mango : 'transparent',
              textShadowRadius: mode === 'night' ? 18 : 0,
            }}
          >
            {order.pickupNumber}
          </Text>
          <Text style={[s.body, { textAlign: 'center' }]}>{t('order.showAtCounter')}</Text>
          <Text style={[s.body, s.bold, { textAlign: 'center' }]}>
            {order.pickupType === 'asap' || !order.pickupAt ? t('order.asapPickup') : t('order.pickupAt', { time: formatDateTime(order.pickupAt, locale, STORE_TIME_ZONE) })}
          </Text>
          {ready && firstName && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8, backgroundColor: c.surface, borderRadius: radii.lg, padding: 10 }}>
              <MenuImage url={imageUrl} size={64} />
              <View style={{ flexShrink: 1 }}>
                <ItemName name={firstName} />
                <Text style={[s.muted, s.bold]}>Sit&Chill</Text>
              </View>
            </View>
          )}
        </View>
        {ready && <Button label={`${t('order.share')} ↗`} variant="blue" onPress={() => void share()} />}
        {shareMsg && <Text style={s.error}>{shareMsg}</Text>}
        <View style={s.card} accessibilityLiveRegion="assertive">
          {order.status === 'cancelled' ? (
            <Text style={s.error}>{t('order.cancelledBanner')}</Text>
          ) : (
            CUSTOMER_STEPS.map((step, i) => (
              <View key={step} style={s.row} accessibilityState={{ selected: i === current }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: i < current ? c.success : i === current ? (step === 'ready' ? c.mango : c.primary) : c.surfaceAlt,
                  }}
                >
                  <Text style={{ color: i < current ? c.onSuccess : i === current ? (step === 'ready' ? c.onMango : c.onPrimary) : c.muted, fontFamily: font.bold, fontSize: fontSizes.base }}>
                    {i < current ? '✓' : i + 1}
                  </Text>
                </View>
                <Text style={[s.body, i === current && s.bold]}>{t(`order.status.${step}`)}</Text>
              </View>
            ))
          )}
        </View>
        <View style={s.card}>
          <Text style={s.h2} accessibilityRole="header">{t('order.receipt')}</Text>
          {order.items.map((i, idx) => (
            <View key={idx} style={[s.between, { alignItems: 'flex-start' }]}>
              <View style={{ flexDirection: 'row', gap: 6, flex: 1 }}>
                <Text style={[s.body, s.bold]}>{i.quantity} ×</Text>
                <ItemName name={itemDisplayName(i, locale)} />
              </View>
              <Text style={s.price}>{formatCAD(i.lineTotalCents, locale)}</Text>
            </View>
          ))}
          <Totals
            subtotalCents={order.subtotalCents}
            taxes={[
              { code: 'GST', rateBps: order.gstRateBps, amountCents: order.gstCents },
              { code: 'PST', rateBps: order.pstRateBps, amountCents: order.pstCents },
            ]}
            totalCents={order.totalCents}
          />
        </View>
        <Button label={t('order.orderMore')} variant="secondary" onPress={() => router.replace('/menu')} />
      </ScrollView>
      {ready && <Confetti />}
    </View>
  );
}
