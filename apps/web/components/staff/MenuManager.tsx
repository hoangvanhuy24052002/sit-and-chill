'use client';

import { fetchMenu, fetchOptionGroups, fetchTaxConfig } from '@sitchill/api-client';
import {
  ALLERGENS,
  BADGES,
  CAFFEINE_LEVELS,
  categoryDisplayName,
  itemDisplayName,
  localized,
  OPTION_CODES,
  TAX_CATEGORY_CODES,
  type ItemOption,
  type MenuCategory,
  type MenuItem,
  type TaxConfig,
} from '@sitchill/core';
import { useCallback, useEffect, useId, useState } from 'react';
import { useI18n } from '@/lib/i18n/client';
import { publicEnv } from '@/lib/publicEnv';
import { getBrowserClient } from '@/lib/supabase/browser';
import { ItemName } from '../ItemName';
import { PhinLoader } from '../PhinLoader';
import { useStaffRole } from './StaffRole';

async function send(url: string, method: string, body: unknown): Promise<string | null> {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (res.ok) return null;
  const json = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
  return json?.error?.message ?? `Error ${res.status}`;
}

const toCents = (dollars: string) => Math.round(Number.parseFloat(dollars.replace(',', '.')) * 100);
const toDollars = (cents: number) => (cents / 100).toFixed(2);

/** A row of checkbox chips for a list field (badges, allergens, option groups). */
function ChipSet<T extends string>({
  legend,
  values,
  selected,
  label,
  onChange,
}: {
  legend: string;
  values: readonly T[];
  selected: T[];
  label: (v: T) => string;
  onChange: (next: T[]) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <label key={v} className="chip !min-h-[44px] !py-1">
            <input
              type="checkbox"
              checked={selected.includes(v)}
              onChange={(e) => onChange(e.target.checked ? [...selected, v] : selected.filter((x) => x !== v))}
            />
            {label(v)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function PriceField({
  label,
  cents,
  optional,
  help,
  onSave,
}: {
  label: string;
  cents: number | null;
  optional?: boolean;
  help?: string;
  onSave: (cents: number | null) => void;
}) {
  const id = useId();
  const [value, setValue] = useState(cents === null ? '' : toDollars(cents));
  return (
    <div>
      <label htmlFor={id} className="label text-sm">
        {label}
      </label>
      <input
        id={id}
        className="field w-28"
        inputMode="decimal"
        value={value}
        aria-describedby={help ? `${id}-help` : undefined}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => {
          if (optional && value.trim() === '') {
            if (cents !== null) onSave(null);
            return;
          }
          const next = toCents(value);
          if (Number.isFinite(next) && next >= 0 && next !== cents) onSave(next);
          else setValue(cents === null ? '' : toDollars(cents));
        }}
      />
      {help && (
        <p id={`${id}-help`} className="mt-1 max-w-40 text-xs text-muted">
          {help}
        </p>
      )}
    </div>
  );
}

function ItemEditor({
  item,
  groups,
  tax,
  onSaved,
}: {
  item: MenuItem;
  groups: ItemOption[];
  tax: TaxConfig;
  onSaved: () => void;
}) {
  const { t, locale } = useI18n();
  const role = useStaffRole();
  const taxId = useId();
  const caffeineId = useId();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const linked = item.options.map((o) => o.id);

  const patch = async (body: Record<string, unknown>) => {
    setStatus(t('common.saving'));
    const err = await send(`/api/staff/menu/items/${item.id}`, 'PATCH', body);
    setStatus(err ?? t('common.saved'));
    if (!err) onSaved();
  };

  const upload = async (file: File) => {
    setStatus(t('common.saving'));
    const path = `${item.slug}-${Date.now()}.${file.name.split('.').pop() ?? 'jpg'}`;
    const supabase = getBrowserClient();
    const { error } = await supabase.storage.from('menu-images').upload(path, file, { upsert: false });
    if (error) {
      setStatus(error.message);
      return;
    }
    const { data } = supabase.storage.from('menu-images').getPublicUrl(path);
    await patch({ imageUrl: data.publicUrl });
  };

  return (
    <li className={`card p-4 ${item.isVisible ? '' : 'opacity-70'}`} data-testid={`staff-item-${item.slug}`}>
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-48 flex-1">
          <ItemName name={itemDisplayName(item, locale)} />
        </div>
        <PriceField label={t('staff.priceRegular')} cents={item.priceRegularCents} onSave={(c) => void patch({ priceRegularCents: c })} />
        <PriceField
          label={t('staff.priceLarge')}
          cents={item.priceLargeCents}
          optional
          help={t('staff.priceLargeHelp')}
          onSave={(c) => void patch({ priceLargeCents: c })}
        />
        <label className="flex min-h-[44px] items-center gap-2 font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-success" checked={item.isVisible} onChange={(e) => void patch({ isVisible: e.target.checked })} />
          {t('staff.visible')}
        </label>
        <label className="flex min-h-[44px] items-center gap-2 font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-primary" checked={item.isSoldOut} onChange={(e) => void patch({ isSoldOut: e.target.checked })} />
          {t('staff.soldOut')}
        </label>
        <button type="button" className="btn btn-secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          {t('common.edit')}
        </button>
      </div>
      <p role="status" aria-live="polite" className="mt-1 min-h-5 text-sm text-muted">
        {status}
      </p>
      {open && (
        <div className="mt-3 space-y-5 border-t-2 border-line pt-4">
          <ChipSet
            legend={t('staff.badges')}
            values={BADGES}
            selected={item.badges}
            label={(b) => t(`badge.${b}`)}
            onChange={(badges) => void patch({ badges })}
          />
          <ChipSet
            legend={t('staff.allergens')}
            values={ALLERGENS}
            selected={item.allergens}
            label={(a) => t(`allergen.${a}`)}
            onChange={(allergens) => void patch({ allergens })}
          />
          <div className="flex flex-wrap items-start gap-4">
            <div>
              <label htmlFor={caffeineId} className="label text-sm">
                {t('staff.caffeine')}
              </label>
              <select id={caffeineId} className="field" value={item.caffeine} onChange={(e) => void patch({ caffeine: e.target.value })}>
                {CAFFEINE_LEVELS.map((c) => (
                  <option key={c} value={c}>
                    {t(`caffeine.${c}`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={taxId} className="label text-sm">
                {t('staff.taxCategory')}
              </label>
              <select
                id={taxId}
                className="field"
                value={item.taxCategoryCode}
                disabled={role !== 'owner'}
                aria-describedby={role !== 'owner' ? `${taxId}-hint` : undefined}
                onChange={(e) => void patch({ taxCategoryCode: e.target.value })}
              >
                {TAX_CATEGORY_CODES.filter((c) => tax.categories.some((x) => x.code === c)).map((c) => (
                  <option key={c} value={c}>
                    {t(`tax.${c}`)}
                  </option>
                ))}
              </select>
              {role !== 'owner' && (
                <p id={`${taxId}-hint`} className="text-xs text-muted">
                  {t('staff.ownerOnly')}
                </p>
              )}
            </div>
            <label className="btn btn-blue mt-6 cursor-pointer">
              {t('staff.uploadImage')}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} />
            </label>
          </div>
          <ChipSet
            legend={t('staff.optionGroups')}
            values={groups.map((g) => g.id)}
            selected={linked.filter((id) => groups.some((g) => g.id === id))}
            label={(id) => localized(groups.find((g) => g.id === id)?.name ?? { en: id, fr: id, vi: id }, locale)}
            onChange={(optionGroupIds) => void patch({ optionGroupIds })}
          />
          <p className="text-sm text-muted">{t('staff.sizeAuto')}</p>
        </div>
      )}
    </li>
  );
}

function ChoiceEditor({ choice, onSaved }: { choice: ItemOption['choices'][number]; onSaved: () => void }) {
  const { t, locale } = useI18n();
  const id = useId();
  const [delta, setDelta] = useState(toDollars(choice.priceDeltaCents));
  const save = async (body: Record<string, unknown>) => {
    const err = await send(`/api/staff/menu/choices/${choice.id}`, 'PATCH', body);
    if (!err) onSaved();
  };
  return (
    <li className="flex items-center gap-2 rounded-2xl bg-surface-alt p-2">
      <span className="flex-1 font-semibold">{localized(choice.name, locale)}</span>
      <label htmlFor={id} className="sr-only">
        {t('staff.price')} {localized(choice.name, locale)}
      </label>
      <span aria-hidden="true">+$</span>
      <input
        id={id}
        className="field w-20"
        inputMode="decimal"
        value={delta}
        onChange={(e) => setDelta(e.target.value)}
        onBlur={() => {
          const cents = toCents(delta);
          if (Number.isFinite(cents) && cents !== choice.priceDeltaCents) void save({ priceDeltaCents: cents });
        }}
      />
      <label className="flex min-h-[44px] items-center gap-1 text-sm">
        <input type="checkbox" className="h-5 w-5 accent-success" checked={choice.isAvailable} onChange={(e) => void save({ isAvailable: e.target.checked })} />
        {t('staff.visible')}
      </label>
    </li>
  );
}

function AddItemForm({
  categories,
  groups,
  onSaved,
}: {
  categories: MenuCategory[];
  groups: ItemOption[];
  onSaved: () => void;
}) {
  const { t, locale } = useI18n();
  const role = useStaffRole();
  const ids = { cat: useId(), vi: useId(), en: useId(), fr: useId(), price: useId(), large: useId(), tax: useId() };
  const [form, setForm] = useState({
    categoryId: categories[0]?.id ?? '',
    nameVi: '',
    nameEn: '',
    nameFr: '',
    price: '5.00',
    large: '',
    taxCategoryCode: 'GST_ONLY',
  });
  const [optionGroupIds, setOptionGroupIds] = useState<string[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });
  const slug = (form.nameEn || form.nameVi)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return (
    <form
      className="card grid gap-4 p-5 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus(t('common.saving'));
        const err = await send('/api/staff/menu/items', 'POST', {
          categoryId: form.categoryId,
          slug,
          nameVi: form.nameVi,
          nameEn: form.nameEn,
          nameFr: form.nameFr || form.nameEn,
          priceRegularCents: toCents(form.price),
          priceLargeCents: form.large.trim() ? toCents(form.large) : null,
          taxCategoryCode: form.taxCategoryCode,
          optionGroupIds,
        });
        setStatus(err ?? t('common.saved'));
        if (!err) {
          setForm({ ...form, nameVi: '', nameEn: '', nameFr: '', large: '' });
          onSaved();
        }
      }}
    >
      <h2 className="text-2xl font-extrabold sm:col-span-2">{t('staff.addItem')}</h2>
      <div>
        <label htmlFor={ids.en} className="label">
          English
        </label>
        <input id={ids.en} lang="en" className="field" required value={form.nameEn} onChange={set('nameEn')} />
      </div>
      <div>
        <label htmlFor={ids.vi} className="label">
          Tiếng Việt
        </label>
        <input id={ids.vi} lang="vi" className="field" required value={form.nameVi} onChange={set('nameVi')} />
      </div>
      <div>
        <label htmlFor={ids.fr} className="label">
          Français
        </label>
        <input id={ids.fr} lang="fr" className="field" value={form.nameFr} onChange={set('nameFr')} />
      </div>
      <div>
        <label htmlFor={ids.cat} className="label">
          {t('staff.category')}
        </label>
        <select id={ids.cat} className="field" value={form.categoryId} onChange={set('categoryId')}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {categoryDisplayName(c.name, locale).primary}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={ids.price} className="label">
          {t('staff.priceRegular')}
        </label>
        <input id={ids.price} className="field" inputMode="decimal" required value={form.price} onChange={set('price')} />
      </div>
      <div>
        <label htmlFor={ids.large} className="label">
          {t('staff.priceLarge')} <span className="font-normal text-muted">({t('common.optional')})</span>
        </label>
        <input id={ids.large} className="field" inputMode="decimal" value={form.large} onChange={set('large')} />
      </div>
      <div>
        <label htmlFor={ids.tax} className="label">
          {t('staff.taxCategory')}
        </label>
        <select id={ids.tax} className="field" value={form.taxCategoryCode} onChange={set('taxCategoryCode')} disabled={role !== 'owner'}>
          {TAX_CATEGORY_CODES.map((c) => (
            <option key={c} value={c}>
              {t(`tax.${c}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <ChipSet
          legend={t('staff.optionGroups')}
          values={groups.map((g) => g.id)}
          selected={optionGroupIds}
          label={(id) => localized(groups.find((g) => g.id === id)?.name ?? { en: id, fr: id, vi: id }, locale)}
          onChange={setOptionGroupIds}
        />
      </div>
      <p className="text-sm text-muted sm:col-span-2">
        {t('staff.slug')}: {slug || '-'}
      </p>
      <button type="submit" className="btn btn-primary sm:col-span-2" disabled={!slug}>
        {t('common.add')}
      </button>
      <p role="status" aria-live="polite" className="text-sm sm:col-span-2">
        {status}
      </p>
    </form>
  );
}

export function MenuManager() {
  const { t, locale } = useI18n();
  const [menu, setMenu] = useState<MenuCategory[] | null>(null);
  const [groups, setGroups] = useState<ItemOption[] | null>(null);
  const [tax, setTax] = useState<TaxConfig | null>(null);

  const load = useCallback(async () => {
    const supabase = getBrowserClient();
    const [m, g, tx] = await Promise.all([
      fetchMenu(supabase, publicEnv.storeId),
      fetchOptionGroups(supabase, publicEnv.storeId),
      fetchTaxConfig(supabase),
    ]);
    setMenu(m);
    setGroups(g);
    setTax(tx);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!menu || !groups || !tax) return <PhinLoader label={t('a11y.loading')} />;
  const editableGroups = groups.filter((g) => g.code !== OPTION_CODES.size);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">{t('staff.menu')}</h1>
      {menu.map((c) => (
        <section key={c.id} aria-labelledby={`mm-${c.id}`} className="space-y-3">
          <h2 id={`mm-${c.id}`} className="text-2xl font-extrabold">
            {categoryDisplayName(c.name, locale).primary}
          </h2>
          <ul className="space-y-3">
            {c.items.map((item) => (
              <ItemEditor
                key={`${item.id}-${item.priceRegularCents}-${item.priceLargeCents}`}
                item={item}
                groups={editableGroups}
                tax={tax}
                onSaved={() => void load()}
              />
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="option-prices" className="space-y-4">
        <h2 id="option-prices" className="text-2xl font-extrabold">
          {t('staff.optionPrices')}
        </h2>
        {editableGroups.map((g) => (
          <fieldset key={g.id} className="card space-y-2 p-4">
            <legend className="sr-only">{localized(g.name, locale)}</legend>
            <p aria-hidden="true" className="font-display text-lg font-extrabold">
              {localized(g.name, locale)}
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {g.choices.map((c) => (
                <ChoiceEditor key={`${c.id}-${c.priceDeltaCents}`} choice={c} onSaved={() => void load()} />
              ))}
            </ul>
          </fieldset>
        ))}
      </section>

      <AddItemForm categories={menu} groups={editableGroups} onSaved={() => void load()} />
    </div>
  );
}
