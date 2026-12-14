import { z } from 'zod';
import { MAX_LINE_QUANTITY } from './pricing.ts';
import { LOCALES, ORDER_STATUSES } from './types.ts';
import { isHttpsUrl } from './uberEats.ts';

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

export const localeSchema = z.enum(LOCALES);
export const uuidSchema = z.uuid();
export const centsSchema = z.int().min(0).max(1_000_000);
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Expected HH:mm');

/* ------------------------------------------------------------------ */
/* Customer-facing requests                                            */
/* ------------------------------------------------------------------ */

export const selectionInputSchema = z.object({
  optionId: uuidSchema,
  choiceIds: z.array(uuidSchema).max(10),
});

export const lineInputSchema = z.object({
  itemId: uuidSchema,
  quantity: z.int().min(1).max(MAX_LINE_QUANTITY),
  selections: z.array(selectionInputSchema).max(12),
  note: z.string().trim().max(140).optional(),
});

export const quoteRequestSchema = z.object({
  lines: z.array(lineInputSchema).min(1).max(30),
});
export type QuoteRequest = z.infer<typeof quoteRequestSchema>;

export const customerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.email().max(254),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s().-]*$/, 'Invalid phone number')
    .optional(),
  /** CASL: express consent, never pre-checked. */
  marketingOptIn: z.boolean().default(false),
});
export type CustomerInput = z.infer<typeof customerSchema>;

export const pickupRequestSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('asap') }),
  z.object({ type: z.literal('scheduled'), at: z.iso.datetime({ offset: true }) }),
]);
export type PickupRequest = z.infer<typeof pickupRequestSchema>;

export const checkoutRequestSchema = z.object({
  lines: z.array(lineInputSchema).min(1).max(30),
  customer: customerSchema,
  pickup: pickupRequestSchema,
  locale: localeSchema,
  notes: z.string().trim().max(280).optional(),
});
export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>;

export const orderLookupSchema = z.object({
  orderId: uuidSchema,
  token: uuidSchema,
});

/* ------------------------------------------------------------------ */
/* API responses (validated by api-client)                             */
/* ------------------------------------------------------------------ */

export const taxLineSchema = z.object({
  code: z.string(),
  name: z.string(),
  rateBps: z.int(),
  taxableCents: z.int(),
  amountCents: z.int(),
});

export const totalsSchema = z.object({
  subtotalCents: z.int(),
  taxes: z.array(taxLineSchema),
  taxCents: z.int(),
  totalCents: z.int(),
});

export const quoteResponseSchema = z.object({
  totals: totalsSchema,
  lines: z.array(
    z.object({
      itemId: z.string(),
      quantity: z.int(),
      unitPriceCents: z.int(),
      lineTotalCents: z.int(),
    }),
  ),
});
export type QuoteResponse = z.infer<typeof quoteResponseSchema>;

export const checkoutResponseSchema = z.object({
  orderId: z.uuid(),
  token: z.uuid(),
  totals: totalsSchema,
  payment: z.discriminatedUnion('mode', [
    z.object({
      mode: z.literal('stripe'),
      clientSecret: z.string(),
      publishableKey: z.string(),
    }),
    z.object({ mode: z.literal('mock') }),
  ]),
});
export type CheckoutResponse = z.infer<typeof checkoutResponseSchema>;

const localizedSchema = z.object({ en: z.string(), fr: z.string(), vi: z.string() });

export const orderViewSchema = z.object({
  id: z.uuid(),
  status: z.enum(ORDER_STATUSES),
  pickupNumber: z.string().nullable(),
  pickupType: z.enum(['asap', 'scheduled']),
  pickupAt: z.string().nullable(),
  customerName: z.string(),
  locale: localeSchema,
  createdAt: z.string(),
  paidAt: z.string().nullable(),
  subtotalCents: z.int(),
  gstCents: z.int(),
  pstCents: z.int(),
  gstRateBps: z.int(),
  pstRateBps: z.int(),
  totalCents: z.int(),
  items: z.array(
    z.object({
      menuItemId: z.string().nullable(),
      nameVi: z.string(),
      nameEn: z.string(),
      nameFr: z.string(),
      quantity: z.int(),
      unitPriceCents: z.int(),
      lineTotalCents: z.int(),
      note: z.string().nullable(),
      selections: z.array(
        z.object({
          optionId: z.string(),
          choiceId: z.string(),
          optionCode: z.string(),
          choiceName: localizedSchema,
        }),
      ),
    }),
  ),
});
export type OrderView = z.infer<typeof orderViewSchema>;

export const pickupSlotsResponseSchema = z.object({
  isOpen: z.boolean(),
  paused: z.boolean(),
  /** Owner/staff message shown to customers while paused (may be empty). */
  pauseMessage: z.string().default(''),
  asapAvailable: z.boolean(),
  leadMinutes: z.int(),
  slots: z.array(z.string()),
});
export type PickupSlotsResponse = z.infer<typeof pickupSlotsResponseSchema>;

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
export type ApiError = z.infer<typeof apiErrorSchema>;

/* ------------------------------------------------------------------ */
/* Staff / owner requests                                              */
/* ------------------------------------------------------------------ */

export const staffStatusUpdateSchema = z.object({
  status: z.enum(['received', 'preparing', 'ready', 'picked_up', 'cancelled']),
});

export const uberEatsUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === '' || isHttpsUrl(v), 'Must be empty or an https:// URL');

export const settingsUpdateSchema = z.object({
  uberEatsUrl: uberEatsUrlSchema,
  onlineOrderingPaused: z.boolean(),
  pauseMessage: z.string().trim().max(200),
  pickupLeadMinutes: z.int().min(0).max(120),
  slotIntervalMinutes: z.union([
    z.literal(5),
    z.literal(10),
    z.literal(15),
    z.literal(20),
    z.literal(30),
  ]),
});
export type SettingsUpdate = z.infer<typeof settingsUpdateSchema>;

export const storeHoursSchema = z
  .array(
    z
      .object({ weekday: z.int().min(0).max(6), opens: hhmm, closes: hhmm })
      .refine((d) => d.opens < d.closes, 'Closing time must be after opening time'),
  )
  .max(7)
  .refine((days) => new Set(days.map((d) => d.weekday)).size === days.length, 'Duplicate weekday');

export const taxRatesUpdateSchema = z
  .array(z.object({ code: z.string().min(1).max(10), rateBps: z.int().min(0).max(2500) }))
  .min(1)
  .max(10);

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'lowercase-with-dashes').max(80);
const imageUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === '' || v.startsWith('/') || isHttpsUrl(v) || v.startsWith('http://'), {
    message: 'Must be a URL or a /path',
  });

export const menuItemCreateSchema = z.object({
  categoryId: uuidSchema,
  slug: slugSchema,
  nameVi: z.string().trim().min(1).max(80),
  nameEn: z.string().trim().min(1).max(80),
  nameFr: z.string().trim().min(1).max(80),
  descriptionEn: z.string().trim().max(500).default(''),
  descriptionFr: z.string().trim().max(500).default(''),
  descriptionVi: z.string().trim().max(500).default(''),
  basePriceCents: z.int().min(0).max(10_000),
  imageUrl: imageUrlSchema.default(''),
  taxCategoryCode: z.string().min(1).max(40),
  isVisible: z.boolean().default(true),
  isSoldOut: z.boolean().default(false),
  sortOrder: z.int().min(0).max(10_000).default(100),
  /** Copy the option set (size, sweetness, …) from an existing item. */
  copyOptionsFromItemId: uuidSchema.optional(),
});
export type MenuItemCreate = z.infer<typeof menuItemCreateSchema>;

export const menuItemPatchSchema = menuItemCreateSchema
  .omit({ copyOptionsFromItemId: true, slug: true })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export type MenuItemPatch = z.infer<typeof menuItemPatchSchema>;

export const choicePatchSchema = z
  .object({
    priceDeltaCents: z.int().min(-1000).max(1000),
    isAvailable: z.boolean(),
    isDefault: z.boolean(),
    nameEn: z.string().trim().min(1).max(60),
    nameFr: z.string().trim().min(1).max(60),
    nameVi: z.string().trim().min(1).max(60),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export type ChoicePatch = z.infer<typeof choicePatchSchema>;

export const choiceCreateSchema = z.object({
  optionId: uuidSchema,
  code: slugSchema,
  nameEn: z.string().trim().min(1).max(60),
  nameFr: z.string().trim().min(1).max(60),
  nameVi: z.string().trim().min(1).max(60),
  priceDeltaCents: z.int().min(-1000).max(1000).default(0),
});
export type ChoiceCreate = z.infer<typeof choiceCreateSchema>;
