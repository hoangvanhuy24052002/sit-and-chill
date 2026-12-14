import { describe, expect, it } from 'vitest';
import { mockPaymentsAllowed, resolvePaymentsMode } from '@/lib/env';

describe('payments mode', () => {
  it('defaults to stripe when a secret key is set, else mock', () => {
    expect(resolvePaymentsMode({ STRIPE_SECRET_KEY: 'sk_test_x' })).toBe('stripe');
    expect(resolvePaymentsMode({})).toBe('mock');
    expect(resolvePaymentsMode({ PAYMENTS_MODE: 'mock', STRIPE_SECRET_KEY: 'sk_test_x' })).toBe('mock');
  });

  it('never allows mock payments in production unless explicitly enabled', () => {
    expect(mockPaymentsAllowed({ NODE_ENV: 'development' })).toBe(true);
    expect(mockPaymentsAllowed({ NODE_ENV: 'production' })).toBe(false);
    expect(mockPaymentsAllowed({ NODE_ENV: 'production', ALLOW_MOCK_PAYMENTS: 'true' })).toBe(true);
    expect(mockPaymentsAllowed({ NODE_ENV: 'development', STRIPE_SECRET_KEY: 'sk_test_x' })).toBe(false);
  });
});
