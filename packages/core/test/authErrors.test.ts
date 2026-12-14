import { describe, expect, it } from 'vitest';
import { authErrorKey } from '../src/authErrors.ts';

describe('authErrorKey', () => {
  it('tells the user to confirm their email instead of "wrong password"', () => {
    expect(authErrorKey({ code: 'email_not_confirmed', status: 400 }, 'signIn')).toBe('account.emailNotConfirmed');
  });
  it('maps wrong credentials', () => {
    expect(authErrorKey({ code: 'invalid_credentials', status: 400 }, 'signIn')).toBe('account.invalidCredentials');
    expect(authErrorKey({ status: 400 }, 'signIn')).toBe('account.invalidCredentials');
  });
  it('maps sign-up problems', () => {
    expect(authErrorKey({ code: 'user_already_exists', status: 422 }, 'signUp')).toBe('account.alreadyRegistered');
    expect(authErrorKey({ code: 'weak_password', status: 422 }, 'signUp')).toBe('account.weakPassword');
  });
  it('maps rate limits', () => {
    expect(authErrorKey({ code: 'over_request_rate_limit', status: 429 }, 'signIn')).toBe('account.tooManyAttempts');
    expect(authErrorKey({ status: 429 }, 'signUp')).toBe('account.tooManyAttempts');
  });
  it('falls back to a friendly generic message', () => {
    expect(authErrorKey({ status: 500, message: 'boom' }, 'signUp')).toBe('account.authFailed');
  });
});
