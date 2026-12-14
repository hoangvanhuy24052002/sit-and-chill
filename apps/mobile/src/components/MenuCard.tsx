import { formatCAD, itemDisplayName, type MenuItem } from '@sitchill/core';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { Badges } from './Badges';
import { ItemName } from './ItemName';
import { MenuImage } from './MenuImage';
import { QuickAddButton } from './QuickAddButton';

/** Menu row: image, English-first name with Vietnamese below, stickers, prices and quick add. */
export function MenuCard({
  item,
  onAdded,
  compact,
  width,
}: {
  item: MenuItem;
  onAdded?: (name: string) => void;
  compact?: boolean;
  /** Grid card of this width (menu grid). */
  width?: number;
}) {
  const { t, locale } = useI18n();
  const { c, s } = useTheme();
  const name = itemDisplayName(item, locale);
  const price =
    item.priceLargeCents !== null
      ? t('menu.regularLarge', {
          regular: formatCAD(item.priceRegularCents, locale),
          large: formatCAD(item.priceLargeCents, locale),
        })
      : formatCAD(item.priceRegularCents, locale);
  const open = () => router.push(`/item/${item.slug}`);
  const a11y = `${name.primary}${name.secondary ? `, ${name.secondary}` : ''}, ${price}${item.isSoldOut ? `, ${t('menu.soldOut')}` : ''}`;

  if (width) {
    return (
      <View style={[s.card, { width, padding: 10, gap: 8, opacity: item.isSoldOut ? 0.7 : 1 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={a11y}
          onPress={open}
          style={{ gap: 8 }}
        >
          <MenuImage url={item.imageUrl} size={width - 20} />
          <Badges badges={item.badges} />
          <ItemName name={name} size="card" />
        </Pressable>
        <View style={{ flex: 1 }} />
        <Text style={s.price}>{price}</Text>
        {item.isSoldOut ? (
          <Text style={[s.muted, { color: c.primaryInk, fontFamily: s.bold.fontFamily }]}>
            {t('menu.soldOut')}
          </Text>
        ) : (
          <View style={{ alignItems: 'flex-end' }}>
            <QuickAddButton item={item} name={name.primary} onAdded={onAdded} />
          </View>
        )}
      </View>
    );
  }

  if (compact) {
    return (
      <View style={[s.card, { width: 200, padding: 12 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={a11y}
          onPress={open}
          style={{ gap: 8 }}
        >
          <MenuImage url={item.imageUrl} size={176} />
          <Badges badges={item.badges} />
          <ItemName name={name} size="card" />
        </Pressable>
        <View style={s.between}>
          <Text style={s.price}>{formatCAD(item.priceRegularCents, locale)}</Text>
          <QuickAddButton item={item} name={name.primary} onAdded={onAdded} />
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        s.card,
        {
          flexDirection: 'row',
          gap: 12,
          alignItems: 'flex-start',
          opacity: item.isSoldOut ? 0.7 : 1,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={a11y}
        onPress={open}
        style={{ flexDirection: 'row', gap: 12, flex: 1 }}
      >
        <MenuImage url={item.imageUrl} size={92} />
        <View style={{ flex: 1, gap: 4 }}>
          <Badges badges={item.badges} />
          <ItemName name={name} size="card" />
          <Text style={s.price}>{price}</Text>
          {item.isSoldOut && (
            <Text style={[s.muted, { color: c.primaryInk, fontFamily: s.bold.fontFamily }]}>
              {t('menu.soldOut')}
            </Text>
          )}
        </View>
      </Pressable>
      <QuickAddButton item={item} name={name.primary} onAdded={onAdded} />
    </View>
  );
}
