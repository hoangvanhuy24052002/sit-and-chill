import type { OrderView } from '@sitchill/core';
import { describe, expect, it } from 'vitest';
import { renderReceipt } from '@/lib/email/receipt';

const order: OrderView = {
  id: '00000000-0000-4000-8000-000000000001',
  status: 'received',
  pickupNumber: 'A-042',
  pickupType: 'asap',
  pickupAt: null,
  customerName: 'Linh',
  locale: 'en',
  createdAt: '2026-12-13T18:00:00Z',
  paidAt: '2026-12-13T18:00:05Z',
  subtotalCents: 1070,
  gstCents: 54,
  pstCents: 35,
  gstRateBps: 500,
  pstRateBps: 700,
  totalCents: 1159,
  items: [
    { menuItemId: null, nameVi: 'Cà Phê Sữa Đá', nameEn: 'Iced Coffee', nameFr: 'Café glacé', quantity: 1, unitPriceCents: 575, lineTotalCents: 575, note: '<script>x</script>', selections: [] },
    { menuItemId: null, nameVi: 'Soda Chanh', nameEn: 'Lime Soda', nameFr: 'Soda', quantity: 1, unitPriceCents: 495, lineTotalCents: 495, note: null, selections: [] },
  ],
};

describe('email receipt', () => {
  it('shows the pickup number and the GST/PST breakdown', () => {
    const { subject, html, text } = renderReceipt(order, 'http://localhost:3000/order/x?t=y');
    expect(subject).toContain('A-042');
    expect(html).toContain('A-042');
    expect(text).toContain('GST (5%): $0.54');
    expect(text).toContain('PST (7%): $0.35');
    expect(text).toContain('Total (CAD): $11.59');
  });

  it('escapes user-provided text', () => {
    const { html } = renderReceipt(order, 'http://x');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('renders in the order language', () => {
    const { text } = renderReceipt({ ...order, locale: 'fr' }, 'http://x');
    expect(text).toContain('Votre numéro de retrait');
  });
});
