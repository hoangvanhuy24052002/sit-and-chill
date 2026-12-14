import { fetchItemBySlug } from '@sitchill/api-client';
import {
  buildCartLine,
  defaultSelections,
  formatCAD,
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
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/Button';
import { MenuImage } from '@/components/MenuImage';
import { PhinLoader } from '@/components/PhinLoader';
import { Stepper } from '@/components/Stepper';
import { useCart } from '@/lib/cart';
import { env } from '@/lib/env';
import { useI18n } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import { colors, s } from '@/lib/theme';

function Choice({ label, selected, disabled, multiple, onPress }: { label: string; selected: boolean; disabled?: boolean; multiple: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole={multiple ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, borderWidth: 2, borderColor: selected ? colors.coffee[800] : colors.cream[300], backgroundColor: selected ? colors.cream[100] : colors.white, opacity: disabled ? 0.5 : 1 }}
    >
      <View style={{ width: 20, height: 20, borderRadius: multiple ? 4 : 10, borderWidth: 2, borderColor: colors.coffee[800], backgroundColor: selected ? colors.lacquer[600] : colors.white }} />
      <Text style={s.body}>{label}</Text>
    </Pressable>
  );
}

export default function ItemScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t, locale } = useI18n();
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

  if (item === undefined) return <PhinLoader label={t('a11y.loading')} />;
  if (item === null) return <Text style={[s.body, { padding: 16 }]}>{t('item.notFound')}</Text>;

  const name = itemDisplayName(item, locale);
  const chosen = (o: ItemOption) => selections.find((x) => x.optionId === o.id)?.choiceIds ?? [];
  const set = (o: ItemOption, ids: string[]) => setSelections((p) => p.map((x) => (x.optionId === o.id ? { ...x, choiceIds: ids } : x)));
  const delta = (c: number) => (c === 0 ? '' : ` (${c > 0 ? '+' : '−'}${formatCAD(Math.abs(c), locale)})`);
  const unavailable = item.isSoldOut || !item.isVisible;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <MenuImage url={item.imageUrl} size={220} style={{ alignSelf: 'center' }} />
      <Text style={s.h1} accessibilityRole="header">{name.primary}</Text>
      <Text style={[s.body, { color: colors.coffee[600] }]}>{name.secondary}</Text>
      <Text style={s.body}>{localized(item.description, locale)}</Text>
      {item.options.map((o) => {
        const ids = chosen(o);
        const multiple = o.selectionType === 'multiple';
        return (
          <View key={o.id} style={s.card} accessibilityRole={multiple ? undefined : 'radiogroup'} accessibilityLabel={localized(o.name, locale)}>
            <View style={s.between}>
              <Text style={[s.body, s.bold, { fontSize: 18 }]}>{localized(o.name, locale)}</Text>
              <Text style={s.muted}>{o.isRequired ? t('item.required') : multiple ? t('item.chooseUpTo', { max: o.maxSelect }) : t('common.optional')}</Text>
            </View>
            {!o.isRequired && !multiple && <Choice label={t('item.none')} selected={ids.length === 0} multiple={false} onPress={() => set(o, [])} />}
            {o.choices.map((c) => {
              const selected = ids.includes(c.id);
              return (
                <Choice
                  key={c.id}
                  label={`${localized(c.name, locale)}${delta(c.priceDeltaCents)}`}
                  selected={selected}
                  multiple={multiple}
                  disabled={!c.isAvailable || (multiple && !selected && ids.length >= o.maxSelect)}
                  onPress={() => set(o, multiple ? (selected ? ids.filter((x) => x !== c.id) : [...ids, c.id]) : [c.id])}
                />
              );
            })}
          </View>
        );
      })}
      <Text style={[s.body, s.bold]}>{t('item.note')}</Text>
      <TextInput style={s.input} value={note} onChangeText={setNote} maxLength={140} placeholder={t('item.notePlaceholder')} accessibilityLabel={t('item.note')} />
      <View style={s.between}>
        <Stepper value={quantity} min={1} max={MAX_LINE_QUANTITY} onChange={setQuantity} />
        <Button
          label={unavailable ? t('menu.soldOut') : t('item.addToCart', { price: formatCAD(priced?.line?.lineTotalCents ?? 0, locale) })}
          disabled={unavailable || !priced?.line}
          onPress={() => {
            const line = buildCartLine(item, selections, quantity, note);
            if (!line) return;
            cart.add(line);
            router.back();
          }}
        />
      </View>
    </ScrollView>
  );
}
