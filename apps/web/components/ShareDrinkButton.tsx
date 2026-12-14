'use client';

import { useState } from 'react';
import { useI18n } from '@/lib/i18n/client';

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Draws a 1080×1350 "drink card" (Instagram portrait) for sharing. */
async function drawCard(name: string, subtitle: string, pickup: string, imageUrl: string | null): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const c = {
    bg: cssVar('--sc-canvas') || '#FFF8EC',
    ink: cssVar('--sc-ink') || '#2B1A12',
    muted: cssVar('--sc-muted') || '#6E4630',
    red: cssVar('--sc-primary') || '#C2261F',
    blue: cssVar('--sc-blue') || '#1A4FD6',
    mango: cssVar('--sc-mango') || '#FFC233',
    surface: cssVar('--sc-surface') || '#FFFFFF',
  };
  const display = cssVar('--font-baloo-2') || '"Baloo 2"';
  const sans = cssVar('--font-be-vietnam-pro') || '"Be Vietnam Pro"';

  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, 1080, 1350);
  // plastic-stool stripes
  for (let x = 0; x < 1080; x += 120) {
    ctx.fillStyle = (x / 120) % 3 === 0 ? c.red : (x / 120) % 3 === 1 ? c.blue : c.mango;
    ctx.fillRect(x, 0, 120, 28);
    ctx.fillRect(x, 1322, 120, 28);
  }
  // photo card
  ctx.fillStyle = c.surface;
  ctx.beginPath();
  ctx.roundRect(140, 110, 800, 760, 48);
  ctx.fill();
  const img = imageUrl ? await loadImage(imageUrl) : null;
  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(170, 140, 740, 700, 36);
    ctx.clip();
    ctx.drawImage(img, 170, 140, 740, 700);
    ctx.restore();
  }
  ctx.fillStyle = c.ink;
  ctx.textAlign = 'center';
  ctx.font = `800 76px ${display}`;
  wrap(ctx, name, 540, 970, 940, 84);
  ctx.fillStyle = c.muted;
  ctx.font = `600 44px ${sans}`;
  ctx.fillText(subtitle, 540, 1120, 940);
  ctx.fillStyle = c.red;
  ctx.font = `800 64px ${display}`;
  ctx.fillText(`Sit&Chill · ${pickup}`, 540, 1240, 940);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(line, x, y + row * lh);
      line = w;
      row++;
    } else line = test;
  }
  ctx.fillText(line, x, y + row * lh);
}

/** "Share my drink": native share sheet with a drink card image, or a download fallback. */
export function ShareDrinkButton({
  name,
  subtitle,
  pickupNumber,
  imageUrl,
}: {
  name: string;
  subtitle: string;
  pickupNumber: string;
  imageUrl: string | null;
}) {
  const { t } = useI18n();
  const [status, setStatus] = useState('');
  const share = async () => {
    const blob = await drawCard(name, subtitle, pickupNumber, imageUrl);
    if (!blob) return;
    const file = new File([blob], 'sitchill-drink.png', { type: 'image/png' });
    const text = t('order.shareText', { name });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text, title: 'Sit&Chill' });
        return;
      }
    } catch {
      // Cancelled or not allowed: fall back to a download.
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitchill-drink.png';
    a.click();
    URL.revokeObjectURL(url);
    setStatus(t('order.shareSaved'));
  };
  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" onClick={share} className="btn btn-blue text-lg" data-testid="share-drink">
        <span aria-hidden="true">📸</span> {t('order.share')}
      </button>
      <p role="status" aria-live="polite" className="text-sm font-semibold text-success-ink">
        {status}
      </p>
    </div>
  );
}
