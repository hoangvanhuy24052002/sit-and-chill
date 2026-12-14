import { fetchItemBySlug } from '@sitchill/api-client';
import {
  buildCartLine,
  defaultSelections,
  formatCAD,
  inactiveOptionIds,
  itemDisplayName,
  localized,
  MAX_LINE_QUANTITY,
  priceLine,
  type ItemOption,
  type MenuItem,
  type SelectionInput,
} from '@sitchill/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { Badges } from '@/components/Badges';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { ItemFacts } from '@/components/ItemFacts';
import { ItemName } from '@/components/ItemName';
import { MenuImage } from '@/components/MenuImage';
import { PhinLoader } from '@/components/PhinLoader';
import { Stepper } from '@/components/Stepper';
import { useCart } from '@/lib/cart';
import { env } from '@/lib/env';
import { haptic } from '@/lib/haptics';
import { useI18n } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';

export default function ItemScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t, locale } = useI18n();
  const { c, s } = useTheme();
  const cart = useCart();
  const [item, setItem] = useState<MenuItem | null | undefined>(undefined);
  const [selections, setSelections] = useState<SelectionInput[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    void fetchItemBySlug(supabase, String(slug), env.storeId)
      .then((i) => {
        setItem(i);
        if (i) setSelections(defaultSelections(i));
      })
      .catch(() => setItem(null));
  }, [slug]);

  const priced = useMemo(() => (item ? priceLine(item, { itemId: item.id, quantity, selections }) : null), [item, quantity, selections]);
  const hidden = useMemo(() => (item ? inactiveOptionIds(item, selections) : new Set<string>()), [item, selections]);

  if (item === undefined) return <PhinLoader label={t('a11y.loading')} />;
  if (item === null) return <Text style={[s.body, { padding: 16 }]}>{t('item.notFound')}</Text>;

  const name = itemDisplayName(item, locale);
  const chosen = (o: ItemOption) => selections.find((x) => x.optionId === o.id)?.choiceIds ?? [];
  const set = (o: ItemOption, ids: string[]) => setSelections((p) => p.map((x) => (x.optionId === o.id ? { ...x, choiceIds: ids } : x)));
  const delta = (cents: number) => (cents === 0 ? '' : ` ${cents > 0 ? '+' : '−'}${formatCAD(Math.abs(cents), locale)}`);
  const unavailable = item.isSoldOut || !item.isVisible;
  const description = localized(item.description, locale);

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={[s.content, { paddingBottom: 120 }]} keyboardShouldPersistTaps="handled">
        <MenuImage url={item.imageUrl} size={240} style={{ alignSelf: 'center' }} />
        <Badges badges={item.badges} />
        <ItemName name={name} size="title" header />
        {description ? <Text style={s.body}>{description}</Text> : null}
        {item.options
          .filter((o) => !hidden.has(o.id))
          .map((o) => {
            const ids = chosen(o);
            const multiple = o.selectionType === 'multiple';
            return (
              <View key={o.id} style={s.card} accessibilityRole={multiple ? undefined : 'radiogroup'} accessibilityLabel={localized(o.name, locale)}>
                <View style={s.between}>
                  <Text style={[s.body, s.bold, { fontSize: 19, flexShrink: 1 }]}>{localized(o.name, locale)}</Text>
                  <Text style={s.muted}>{o.isRequired ? t('item.required') : multiple ? t('item.chooseUpTo', { max: o.maxSelect }) : t('common.optional')}</Text>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {!o.isRequired && !multiple && <Chip label={t('item.none')} selected={ids.length === 0} onPress={() => set(o, [])} />}
                  {o.choices.map((ch) => {
                    const selected = ids.includes(ch.id);
                    return (
                      <Chip
                        key={ch.id}
                        testID={`option-${o.code}-${ch.code}`}
                        role={multiple ? 'checkbox' : 'radio'}
                        label={`${localized(ch.name, locale)}${delta(ch.priceDeltaCents)}`}
                        selected={selected}
                        disabled={!ch.isAvailable || (multiple && !selected && ids.length >= o.maxSelect)}
                        onPress={() => set(o, multiple ? (selected ? ids.filter((x) => x !== ch.id) : [...ids, ch.id]) : [ch.id])}
                      />
                    );
                  })}
                </View>
              </View>
            );
          })}
        <ItemFacts allergens={item.allergens} caffeine={item.caffeine} />
        <Text style={[s.body, s.bold]}>{t('item.note')}</Text>
        <TextInput
          style={s.input}
          value={note}
          onChangeText={setNote}
          maxLength={140}
          placeholder={t('item.notePlaceholder')}
          placeholderTextColor={c.muted}
          accessibilityLabel={t('item.note')}
        />
      </ScrollView>
      {/* Sticky add bar */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 12, paddingBottom: 20, backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.line, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Stepper value={quantity} min={1} max={MAX_LINE_QUANTITY} onChange={setQuantity} />
        <Button
          style={{ flex: 1 }}
          testID="add-to-cart"
          label={unavailable ? t('menu.soldOut') : t('item.addToCart', { price: formatCAD(priced?.line?.lineTotalCents ?? 0, locale) })}
          disabled={unavailable || !priced?.line}
          onPress={() => {
            const line = buildCartLine(item, selections, quantity, note);
            if (!line) return;
            cart.add(line);
            haptic.added();
            router.back();
          }}
        />
      </View>
    </View>
  );
}
