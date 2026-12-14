import 'server-only';
import { z } from 'zod';

const schema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'SUPABASE_SERVICE_ROLE_KEY is required'),
  APP_URL: z.url().default('http://localhost:3000'),
  PAYMENTS_MODE: z.enum(['stripe', 'mock', '']).optional(),
  ALLOW_MOCK_PAYMENTS: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_SECURE: z.string().optional(),
  EMAIL_FROM: z.string().default('SIT&Chill <receipts@sitchill.example>'),
  NODE_ENV: z.string().optional(),
});

export type ServerEnv = z.infer<typeof schema>;
let cached: ServerEnv | undefined;

export function serverEnv(): ServerEnv {
  cached ??= schema.parse(process.env);
  return cached;
}

export type PaymentsMode = 'stripe' | 'mock';

/** Resolves the payment mode; see .env.example. */
export function resolvePaymentsMode(env: Pick<ServerEnv, 'PAYMENTS_MODE' | 'STRIPE_SECRET_KEY'>): PaymentsMode {
  if (env.PAYMENTS_MODE === 'stripe' || env.PAYMENTS_MODE === 'mock') return env.PAYMENTS_MODE;
  return env.STRIPE_SECRET_KEY ? 'stripe' : 'mock';
}

/** Mock payments must never be reachable in production by accident. */
export function mockPaymentsAllowed(
  env: Pick<ServerEnv, 'NODE_ENV' | 'ALLOW_MOCK_PAYMENTS' | 'PAYMENTS_MODE' | 'STRIPE_SECRET_KEY'>,
): boolean {
  if (resolvePaymentsMode(env) !== 'mock') return false;
  return env.NODE_ENV !== 'production' || env.ALLOW_MOCK_PAYMENTS === 'true';
}
