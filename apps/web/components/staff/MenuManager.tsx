'use client';

import { fetchMenu, fetchTaxConfig } from '@sitchill/api-client';
import { localized, type MenuCategory, type MenuItem, type TaxConfig } from '@sitchill/core';
import { useCallback, useEffect, useId, useState } from 'react';
import { useI18n } from '@/lib/i18n/client';
import { publicEnv } from '@/lib/publicEnv';
import { getBrowserClient } from '@/lib/supabase/browser';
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

function ItemEditor({ item, tax, onSaved }: { item: MenuItem; tax: TaxConfig; onSaved: () => void }) {
  const { t, locale } = useI18n();
  const role = useStaffRole();
  const priceId = useId();
  const taxId = useId();
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState(toDollars(item.basePriceCents));
  const [status, setStatus] = useState<string | null>(null);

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
    <li className={`card p-4 ${item.isVisible ? '' : 'opacity-70'}`}>
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-48 flex-1">
          <p className="text-lg font-bold" lang="vi">
            {item.nameVi}
          </p>
          <p className="text-sm text-coffee-600">{item.nameEn}</p>
        </div>
        <div className="flex items-end gap-2">
          <div>
            <label htmlFor={priceId} className="label text-sm">
              {t('staff.price')} (CAD)
            </label>
            <input
              id={priceId}
              className="field w-24"
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              onBlur={() => {
                const cents = toCents(price);
                if (Number.isFinite(cents) && cents >= 0 && cents !== item.basePriceCents) void patch({ basePriceCents: cents });
                else setPrice(toDollars(item.basePriceCents));
              }}
            />
          </div>
        </div>
        <label className="flex min-h-[44px] items-center gap-2 font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-bamboo-600" checked={item.isVisible} onChange={(e) => void patch({ isVisible: e.target.checked })} />
          {t('staff.visible')}
        </label>
        <label className="flex min-h-[44px] items-center gap-2 font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-lacquer-600" checked={item.isSoldOut} onChange={(e) => void patch({ isSoldOut: e.target.checked })} />
          {t('staff.soldOut')}
        </label>
        <button type="button" className="btn btn-secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          {t('staff.options')}
        </button>
      </div>
      <p role="status" aria-live="polite" className="mt-1 min-h-5 text-sm text-coffee-600">
        {status}
      </p>
      {open && (
        <div className="mt-3 space-y-4 border-t-2 border-cream-200 pt-3">
          <div className="flex flex-wrap items-end gap-4">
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
                {tax.categories.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.rateCodes.join(' + ') || '0%'})
                  </option>
                ))}
              </select>
              {role !== 'owner' && (
                <p id={`${taxId}-hint`} className="text-xs text-coffee-600">
                  {t('staff.ownerOnly')}
                </p>
              )}
            </div>
            <label className="btn btn-blue cursor-pointer">
              {t('staff.uploadImage')}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} />
            </label>
          </div>
          {item.options.map((o) => (
            <fieldset key={o.id} className="space-y-2">
              <legend className="font-bold">{localized(o.name, locale)}</legend>
              <ul className="grid gap-2 sm:grid-cols-2">
                {o.choices.map((c) => (
                  <ChoiceEditor key={c.id} choice={c} onSaved={onSaved} />
                ))}
              </ul>
            </fieldset>
          ))}
        </div>
      )}
    </li>
  );
}

function ChoiceEditor({ choice, onSaved }: { choice: MenuItem['options'][number]['choices'][number]; onSaved: () => void }) {
  const { t, locale } = useI18n();
  const id = useId();
  const [delta, setDelta] = useState(toDollars(choice.priceDeltaCents));
  const save = async (body: Record<string, unknown>) => {
    const err = await send(`/api/staff/menu/choices/${choice.id}`, 'PATCH', body);
    if (!err) onSaved();
  };
  return (
    <li className="flex items-center gap-2 rounded-md bg-cream-100 p-2">
      <span className="flex-1">{localized(choice.name, locale)}</span>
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
      <label className="flex items-center gap-1 text-sm">
        <input type="checkbox" className="h-5 w-5 accent-bamboo-600" checked={choice.isAvailable} onChange={(e) => void save({ isAvailable: e.target.checked })} />
        {t('staff.visible')}
      </label>
    </li>
  );
}

function AddItemForm({ categories, tax, onSaved }: { categories: MenuCategory[]; tax: TaxConfig; onSaved: () => void }) {
  const { t } = useI18n();
  const ids = { cat: useId(), vi: useId(), en: useId(), fr: useId(), price: useId(), tax: useId(), copy: useId() };
  const [form, setForm] = useState({
    categoryId: categories[0]?.id ?? '',
    nameVi: '',
    nameEn: '',
    nameFr: '',
    price: '5.00',
    taxCategoryCode: 'prepared_food_beverage',
    copyFrom: '',
  });
  const [status, setStatus] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });
  const slug = form.nameVi
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const allItems = categories.flatMap((c) => c.items);

  return (
    <form
      className="card grid gap-3 p-4 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus(t('common.saving'));
        const err = await send('/api/staff/menu/items', 'POST', {
          categoryId: form.categoryId,
          slug,
          nameVi: form.nameVi,
          nameEn: form.nameEn,
          nameFr: form.nameFr || form.nameEn,
          basePriceCents: toCents(form.price),
          taxCategoryCode: form.taxCategoryCode,
          ...(form.copyFrom ? { copyOptionsFromItemId: form.copyFrom } : {}),
        });
        setStatus(err ?? t('common.saved'));
        if (!err) {
          setForm({ ...form, nameVi: '', nameEn: '', nameFr: '' });
          onSaved();
        }
      }}
    >
      <h2 className="text-xl font-bold sm:col-span-2">{t('staff.addItem')}</h2>
      <div>
        <label htmlFor={ids.cat} className="label">
          {t('menu.categories')}
        </label>
        <select id={ids.cat} className="field" value={form.categoryId} onChange={set('categoryId')}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name.en} / {c.name.vi}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={ids.price} className="label">
          {t('staff.price')} (CAD)
        </label>
        <input id={ids.price} className="field" inputMode="decimal" required value={form.price} onChange={set('price')} />
      </div>
      <div>
        <label htmlFor={ids.vi} className="label">
          Tiếng Việt
        </label>
        <input id={ids.vi} lang="vi" className="field" required value={form.nameVi} onChange={set('nameVi')} />
      </div>
      <div>
        <label htmlFor={ids.en} className="label">
          English
        </label>
        <input id={ids.en} className="field" required value={form.nameEn} onChange={set('nameEn')} />
      </div>
      <div>
        <label htmlFor={ids.fr} className="label">
          Français
        </label>
        <input id={ids.fr} lang="fr" className="field" value={form.nameFr} onChange={set('nameFr')} />
      </div>
      <div>
        <label htmlFor={ids.tax} className="label">
          {t('staff.taxCategory')}
        </label>
        <select id={ids.tax} className="field" value={form.taxCategoryCode} onChange={set('taxCategoryCode')}>
          {tax.categories.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={ids.copy} className="label">
          {t('staff.options')}: copy from
        </label>
        <select id={ids.copy} className="field" value={form.copyFrom} onChange={set('copyFrom')}>
          <option value="">-</option>
          {allItems.map((i) => (
            <option key={i.id} value={i.id}>
              {i.nameVi} ({i.nameEn})
            </option>
          ))}
        </select>
      </div>
      <p className="text-sm text-coffee-600 sm:col-span-2">slug: {slug || '-'}</p>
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
  const [tax, setTax] = useState<TaxConfig | null>(null);

  const load = useCallback(async () => {
    const supabase = getBrowserClient();
    const [m, tx] = await Promise.all([fetchMenu(supabase, publicEnv.storeId), fetchTaxConfig(supabase)]);
    setMenu(m);
    setTax(tx);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (!menu || !tax) return <PhinLoader label={t('a11y.loading')} />;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">{t('staff.menu')}</h1>
      {menu.map((c) => (
        <section key={c.id} aria-labelledby={`mm-${c.id}`} className="space-y-3">
          <h2 id={`mm-${c.id}`} className="text-2xl font-bold">
            {localized(c.name, locale)}
          </h2>
          <ul className="space-y-3">
            {c.items.map((item) => (
              <ItemEditor key={`${item.id}-${item.basePriceCents}`} item={item} tax={tax} onSaved={() => void load()} />
            ))}
          </ul>
        </section>
      ))}
      <AddItemForm categories={menu} tax={tax} onSaved={() => void load()} />
    </div>
  );
}
