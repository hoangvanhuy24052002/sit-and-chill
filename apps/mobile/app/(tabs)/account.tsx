import { fetchItemsByIds, fetchMyOrders, reorderLines, type OrderSummary } from '@sitchill/api-client';
import { authErrorKey, formatCAD, formatDateTime, itemDisplayName, STORE_TIME_ZONE, type OrderStatus } from '@sitchill/core';
import type { User } from '@supabase/supabase-js';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Linking, ScrollView, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { LanguagePicker } from '@/components/LanguagePicker';
import { useCart } from '@/lib/cart';
import { env } from '@/lib/env';
import { useI18n } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useTheme } from '@/lib/theme';

export default function Account() {
  const { t, locale } = useI18n();
  const { c, s } = useTheme();
  const cart = useCart();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // True when sign-in failed only because the email link hasn't been clicked yet.
  const [needsConfirm, setNeedsConfirm] = useState(false);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    setUser(data.user);
    setOrders(data.user ? await fetchMyOrders(supabase) : []);
  }, []);

  useEffect(() => {
    void refresh();
    const { data } = supabase.auth.onAuthStateChange(() => void refresh());
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  const submit = async () => {
    setBusy(true);
    setMessage(null);
    setNeedsConfirm(false);
    const { data, error } =
      mode === 'signIn'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password, options: { data: { locale } } });
    setBusy(false);
    if (error) {
      const key = authErrorKey(error, mode);
      setNeedsConfirm(key === 'account.emailNotConfirmed');
      setMessage(t(key));
    }
    else if (mode === 'signUp' && !data.session) setMessage(t('account.checkEmail'));
  };

  const resend = async () => {
    setBusy(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    setBusy(false);
    if (error) setMessage(t(authErrorKey(error, 'signUp')));
    else {
      setNeedsConfirm(false);
      setMessage(t('account.confirmationResent', { email }));
    }
  };

  const reorder = async (o: OrderSummary) => {
    const items = await fetchItemsByIds(supabase, o.items.map((i) => i.menuItemId).filter((x): x is string => !!x), env.storeId);
    const { lines, skipped } = reorderLines(o, items);
    lines.forEach((l) => cart.add(l));
    setMessage(skipped > 0 ? `${t('account.reordered')} ${t('account.reorderSkipped')}` : t('account.reordered'));
    if (lines.length) router.push('/cart');
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      {!user ? (
        <View style={s.card}>
          <Text style={s.h2} accessibilityRole="header">{mode === 'signIn' ? t('account.signIn') : t('account.signUp')}</Text>
          <TextInput style={s.input} placeholderTextColor={c.muted} placeholder={t('account.email')} accessibilityLabel={t('account.email')} autoCapitalize="none" keyboardType="email-address" autoComplete="email" value={email} onChangeText={setEmail} />
          <TextInput style={s.input} placeholderTextColor={c.muted} placeholder={t('account.password')} accessibilityLabel={t('account.password')} secureTextEntry autoComplete="password" value={password} onChangeText={setPassword} />
          <Button label={mode === 'signIn' ? t('account.signIn') : t('account.signUp')} loading={busy} onPress={() => void submit()} />
          {needsConfirm && <Button variant="secondary" label={t('account.resendConfirmation')} disabled={busy} onPress={() => void resend()} />}
          <Button variant="secondary" label={mode === 'signIn' ? t('account.signUp') : t('account.signIn')} onPress={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')} />
        </View>
      ) : (
        <View style={s.card}>
          <Text style={s.h2} accessibilityRole="header">{t('account.title')}</Text>
          <Text style={s.muted}>{user.email}</Text>
          <Button variant="secondary" label={t('account.signOut')} onPress={() => void supabase.auth.signOut()} />
        </View>
      )}
      {message && <Text style={[s.body, { color: c.ink }]} accessibilityLiveRegion="polite">{message}</Text>}
      {user && (
        <View style={{ gap: 12 }}>
          <Text style={s.h2} accessibilityRole="header">{t('account.history')}</Text>
          {orders.length === 0 && <Text style={s.body}>{t('account.noOrders')}</Text>}
          {orders.map((o) => (
            <View key={o.id} style={s.card}>
              <Text style={s.h2}>{o.pickupNumber}</Text>
              <Text style={s.muted}>
                {formatDateTime(o.createdAt, locale, STORE_TIME_ZONE)} · {t(`order.status.${o.status as OrderStatus}`)} · {formatCAD(o.totalCents, locale)}
              </Text>
              <Text style={s.body}>{o.items.map((i) => `${i.quantity} × ${itemDisplayName(i, locale).primary}`).join(', ')}</Text>
              <Button label={t('account.reorder')} onPress={() => void reorder(o)} />
            </View>
          ))}
        </View>
      )}
      <View style={s.card}>
        <ThemeToggle />
        <Text style={[s.body, s.bold, { marginTop: 8 }]}>{t('a11y.language')}</Text>
        <LanguagePicker />
      </View>
      <Button variant="secondary" label={t('privacy.title')} onPress={() => void Linking.openURL(`${env.apiUrl}/privacy`)} />
    </ScrollView>
  );
}
