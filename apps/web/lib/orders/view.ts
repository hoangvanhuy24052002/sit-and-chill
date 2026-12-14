import type { OrderView } from '@sitchill/core';

export const ORDER_VIEW_FIELDS =
  'id, status, pickup_number, pickup_type, pickup_at, customer_name, locale, created_at, paid_at, subtotal_cents, gst_cents, pst_cents, gst_rate_bps, pst_rate_bps, total_cents, order_items (menu_item_id, name_vi, name_en, name_fr, quantity, unit_price_cents, line_total_cents, note, selections)';

export interface OrderRow {
  id: string;
  status: OrderView['status'];
  pickup_number: string | null;
  pickup_type: 'asap' | 'scheduled';
  pickup_at: string | null;
  customer_name: string;
  locale: OrderView['locale'];
  created_at: string;
  paid_at: string | null;
  subtotal_cents: number;
  gst_cents: number;
  pst_cents: number;
  gst_rate_bps: number;
  pst_rate_bps: number;
  total_cents: number;
  order_items: {
    menu_item_id: string | null;
    name_vi: string;
    name_en: string;
    name_fr: string;
    quantity: number;
    unit_price_cents: number;
    line_total_cents: number;
    note: string | null;
    selections: OrderView['items'][number]['selections'];
  }[];
}

/** Public view of an order: first name only, no email/phone. */
export function mapOrderView(row: OrderRow): OrderView {
  return {
    id: row.id,
    status: row.status,
    pickupNumber: row.pickup_number,
    pickupType: row.pickup_type,
    pickupAt: row.pickup_at,
    customerName: row.customer_name.split(/\s+/)[0] ?? '',
    locale: row.locale,
    createdAt: row.created_at,
    paidAt: row.paid_at,
    subtotalCents: row.subtotal_cents,
    gstCents: row.gst_cents,
    pstCents: row.pst_cents,
    gstRateBps: row.gst_rate_bps,
    pstRateBps: row.pst_rate_bps,
    totalCents: row.total_cents,
    items: row.order_items.map((i) => ({
      menuItemId: i.menu_item_id,
      nameVi: i.name_vi,
      nameEn: i.name_en,
      nameFr: i.name_fr,
      quantity: i.quantity,
      unitPriceCents: i.unit_price_cents,
      lineTotalCents: i.line_total_cents,
      note: i.note,
      selections: (i.selections ?? []).map((s) => ({
        optionId: s.optionId,
        choiceId: s.choiceId,
        optionCode: s.optionCode,
        choiceName: s.choiceName,
      })),
    })),
  };
}
