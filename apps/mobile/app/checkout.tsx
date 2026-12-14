import { ApiRequestError } from '@sitchill/api-client';
import { formatDateTime, STORE_TIME_ZONE, toLineInputs, type PickupSlotsResponse } from '@sitchill/core';
import { useStripe } from '@stripe/stripe-react-native';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { PhinLoader } from '@/components/PhinLoader';
import { api } from '@/lib/api';
import { useCart } from '@/lib/cart';
import { errorKey } from '@/lib/errors';
import { useI18n } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';

export default function Checkout() {
  const { t, locale } = useI18n();
  const { c, s } = useTheme();
  const cart = useCart();
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [marketing, setMarketing] = useState(false); // CASL: off by default
  const [slots, setSlots] = useState<PickupSlotsResponse | null>(null);
  const [pickup, setPickup] = useState<'asap' | string>('asap');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => data.user?.email && setEmail(data.user.email));
    api
      .pickupSlots()
      .then((sl) => {
        setSlots(sl);
        if (!sl.asapAvailable && sl.slots[0]) setPickup(sl.slots[0]);
      })
      .catch(() => setError(t('errors.network')));
  }, [t]);

  if (!slots) return <PhinLoader label={t('a11y.loading')} />;

  const submit = async () => {
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t('errors.VALIDATION'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await api.checkout({
        lines: toLineInputs(cart.lines),
        customer: { name: name.trim(), email: email.trim(), ...(phone.trim() ? { phone: phone.trim() } : {}), marketingOptIn: marketing },
        pickup: pickup === 'asap' ? { type: 'asap' } : { type: 'scheduled', at: pickup },
        locale,
      });
      if (res.payment.mode === 'stripe') {
        // PaymentSheet: cards, Apple Pay and Google Pay (wallets need a development build).
        const init = await initPaymentSheet({
          merchantDisplayName: 'SIT&Chill',
          paymentIntentClientSecret: res.payment.clientSecret,
          applePay: { merchantCountryCode: 'CA' },
          googlePay: { merchantCountryCode: 'CA', currencyCode: 'CAD', testEnv: true },
          returnURL: 'sitchill://stripe-redirect',
          defaultBillingDetails: { name: name.trim(), email: email.trim() },
        });
        if (init.error) throw new Error(init.error.message);
        const result = await presentPaymentSheet();
        if (result.error) {
          setError(result.error.code === 'Canceled' ? null : t('checkout.paymentFailed'));
          setBusy(false);
          return;
        }
      } else {
        await api.simulatePayment(res.orderId, res.token);
      }
      cart.clear();
      router.replace({ pathname: '/order/[id]', params: { id: res.orderId, t: res.token } });
    } catch (e) {
      setError(e instanceof ApiRequestError ? t(errorKey(e.code)) : t('checkout.paymentFailed'));
      setBusy(false);
    }
  };

  const options: { key: string; label: string; disabled: boolean }[] = [
    { key: 'asap', label: t('checkout.asap', { minutes: slots.leadMinutes }), disabled: !slots.asapAvailable },
    ...slots.slots.slice(0, 24).map((sl) => ({ key: sl, label: formatDateTime(sl, locale, STORE_TIME_ZONE), disabled: false })),
  ];

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <View style={s.card}>
        <Text style={s.h2} accessibilityRole="header">{t('checkout.contact')}</Text>
        <Text style={[s.body, s.bold]}>{t('checkout.name')}</Text>
        <TextInput style={s.input} placeholderTextColor={c.muted} value={name} onChangeText={setName} autoComplete="name" accessibilityLabel={t('checkout.name')} />
        <Text style={[s.body, s.bold]}>{t('checkout.email')}</Text>
        <TextInput style={s.input} value={email} onChangeText={setEmail} autoComplete="email" keyboardType="email-address" autoCapitalize="none" accessibilityLabel={t('checkout.email')} />
        <Text style={[s.body, s.bold]}>{t('checkout.phone')} ({t('common.optional')})</Text>
        <TextInput style={s.input} value={phone} onChangeText={setPhone} autoComplete="tel" keyboardType="phone-pad" accessibilityLabel={t('checkout.phone')} />
        <View style={[s.row, { marginTop: 8 }]}>
          <Switch value={marketing} onValueChange={setMarketing} accessibilityLabel={t('checkout.marketing')} trackColor={{ true: c.primary, false: c.line }} />
          <Text style={[s.muted, { flex: 1 }]}>{t('checkout.marketing')}</Text>
        </View>
      </View>
      <View style={s.card} accessibilityRole="radiogroup" accessibilityLabel={t('checkout.pickup')}>
        <Text style={s.h2} accessibilityRole="header">{t('checkout.pickup')}</Text>
        {slots.paused ? (
          <Text style={s.error}>
            {t('checkout.paused')}
            {slots.pauseMessage ? `\n${slots.pauseMessage}` : ''}
          </Text>
        ) : (
          options.map((o) => (
            <Pressable
              key={o.key}
              accessibilityRole="radio"
              accessibilityState={{ checked: pickup === o.key, disabled: o.disabled }}
              disabled={o.disabled}
              onPress={() => setPickup(o.key)}
              style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, opacity: o.disabled ? 0.45 : 1 }}
            >
              <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: c.lineStrong, backgroundColor: pickup === o.key ? c.primary : c.surface }} />
              <Text style={s.body}>{o.label}</Text>
            </Pressable>
          ))
        )}
      </View>
      <View style={[s.card, { backgroundColor: c.blueSoft }]}>
        <Text style={[s.body, s.bold]}>{t('checkout.express')}</Text>
        <Text style={s.muted}>{t('home.step2')}</Text>
      </View>
      <Text style={s.muted}>{t('checkout.privacyNote')}</Text>
      {error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
      <Button
        label={busy ? t('checkout.processing') : t('checkout.continueToPayment')}
        loading={busy}
        disabled={slots.paused || cart.lines.length === 0}
        onPress={() => void submit()}
      />
    </ScrollView>
  );
}
