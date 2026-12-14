import 'server-only';
import {
  createTranslator,
  formatCAD,
  formatDateTime,
  formatRate,
  itemDisplayName,
  STORE_TIME_ZONE,
  type OrderView,
} from '@sitchill/core';
import { colors } from '@sitchill/ui';
import nodemailer from 'nodemailer';
import { serverEnv } from '../env';

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

/** Plain, accessible HTML receipt with the pickup number and the GST/PST breakdown. */
export function renderReceipt(order: OrderView, orderUrl: string): { subject: string; html: string; text: string } {
  const locale = order.locale;
  const t = createTranslator(locale);
  const money = (c: number) => formatCAD(c, locale);
  const pickup =
    order.pickupType === 'asap' || !order.pickupAt
      ? t('order.asapPickup')
      : t('order.pickupAt', { time: formatDateTime(order.pickupAt, locale, STORE_TIME_ZONE) });

  const rows = order.items
    .map((i) => {
      const name = itemDisplayName(i, locale);
      const opts = i.selections.map((s) => s.choiceName[locale]).join(' · ');
      return `<tr>
        <td style="padding:8px 0;vertical-align:top">${i.quantity} ×</td>
        <td style="padding:8px">
          <strong>${escape(name.primary)}</strong><br>
          ${name.secondary ? `<span lang="${name.secondaryLang}" style="color:${colors.coffee[600]};font-size:14px">${escape(name.secondary)}</span>` : ''}
          ${opts ? `<br><span style="color:${colors.coffee[600]};font-size:13px">${escape(opts)}</span>` : ''}
          ${i.note ? `<br><em style="font-size:13px">${escape(i.note)}</em>` : ''}
        </td>
        <td style="padding:8px 0;text-align:right;vertical-align:top">${money(i.lineTotalCents)}</td>
      </tr>`;
    })
    .join('');

  const totalRow = (label: string, value: string, bold = false) =>
    `<tr><td colspan="2" style="padding:4px 0;${bold ? 'font-weight:700' : ''}">${escape(label)}</td>
     <td style="padding:4px 0;text-align:right;${bold ? 'font-weight:700' : ''}">${value}</td></tr>`;

  const gstLabel = t('order.tax', { name: 'GST', rate: formatRate(order.gstRateBps, locale) });
  const pstLabel = t('order.tax', { name: 'PST', rate: formatRate(order.pstRateBps, locale) });

  const html = `<!doctype html><html lang="${locale}"><body style="margin:0;background:${colors.cream[100]};font-family:'Be Vietnam Pro',Arial,sans-serif;color:${colors.coffee[900]}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
  <table role="presentation" width="100%" style="max-width:520px;background:#fff;border-radius:16px;padding:24px">
    <tr><td>
      <h1 style="margin:0 0 4px;font-size:22px;color:${colors.stoolRed[600]}">SIT&amp;Chill</h1>
      <p style="margin:0 0 16px">${escape(t('order.title'))}</p>
      <p style="margin:0;font-size:14px">${escape(t('order.pickupNumber'))}</p>
      <p style="margin:4px 0 8px;font-size:48px;font-weight:800;letter-spacing:2px">${escape(order.pickupNumber ?? '')}</p>
      <p style="margin:0 0 16px">${escape(pickup)}</p>
      <h2 style="font-size:16px;margin:16px 0 8px">${escape(t('order.receipt'))}</h2>
      <table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px">
        ${rows}
        <tr><td colspan="3"><hr style="border:none;border-top:1px solid ${colors.cream[300]}"></td></tr>
        ${totalRow(t('order.subtotal'), money(order.subtotalCents))}
        ${totalRow(gstLabel, money(order.gstCents))}
        ${totalRow(pstLabel, money(order.pstCents))}
        ${totalRow(t('order.total'), money(order.totalCents), true)}
      </table>
      <p style="margin:24px 0 0"><a href="${escape(orderUrl)}" style="color:${colors.electric[600]}">${escape(t('order.statusLabel'))} →</a></p>
      <p style="margin:24px 0 0;font-size:12px;color:${colors.coffee[600]}">SIT&amp;Chill · Burnaby, BC · GST/HST registration number: [to be added]</p>
    </td></tr>
  </table></td></tr></table></body></html>`;

  const text = [
    `SIT&Chill: ${t('order.title')}`,
    `${t('order.pickupNumber')}: ${order.pickupNumber ?? ''}`,
    pickup,
    '',
    ...order.items.map(
      (i) => `${i.quantity} × ${itemDisplayName(i, locale).primary}  ${money(i.lineTotalCents)}`,
    ),
    '',
    `${t('order.subtotal')}: ${money(order.subtotalCents)}`,
    `${gstLabel}: ${money(order.gstCents)}`,
    `${pstLabel}: ${money(order.pstCents)}`,
    `${t('order.total')}: ${money(order.totalCents)}`,
    '',
    orderUrl,
  ].join('\n');

  return { subject: `SIT&Chill · ${order.pickupNumber ?? ''} · ${t('order.receipt')}`, html, text };
}

export async function sendReceiptEmail(order: OrderView, to: string, publicToken: string): Promise<void> {
  const env = serverEnv();
  if (!env.SMTP_HOST) {
    console.info('[email] SMTP_HOST not set; skipping receipt for', order.id);
    return;
  }
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT ?? 587,
    secure: env.SMTP_SECURE === 'true',
    ...(env.SMTP_USER ? { auth: { user: env.SMTP_USER, pass: env.SMTP_PASS ?? '' } } : {}),
  });
  const url = `${env.APP_URL}/order/${order.id}?t=${publicToken}`;
  const { subject, html, text } = renderReceipt(order, url);
  await transport.sendMail({ from: env.EMAIL_FROM, to, subject, html, text });
}
