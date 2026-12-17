import { withTokenSafeStateCookieNames } from './state-cookie';
import { describe, expect, test } from 'vitest';

describe('withTokenSafeStateCookieNames', () => {
  test('replaces the ":" in the oauth2 state cookie name and keeps value and attributes', () => {
    const response = new Response(null, {
      status: 302,
      headers: {
        Location: 'https://auth.example.com/oauth/v2/authorize',
        'Set-Cookie':
          'oauth2:2fc93b01-93aa-4f57-9b8b-f3cc6a9913c8=state=abc&abc=verifier; Path=/; Max-Age=300; HttpOnly; SameSite=Lax',
      },
    });

    const renamed = withTokenSafeStateCookieNames(response);

    expect(renamed.status).toBe(302);
    expect(renamed.headers.get('Location')).toBe('https://auth.example.com/oauth/v2/authorize');
    expect(renamed.headers.getSetCookie()).toEqual([
      'oauth2_2fc93b01-93aa-4f57-9b8b-f3cc6a9913c8=state=abc&abc=verifier; Path=/; Max-Age=300; HttpOnly; SameSite=Lax',
    ]);
  });

  test('leaves cookies with valid names untouched', () => {
    const response = new Response(null, {
      headers: [
        ['Set-Cookie', '_session=e30%3D; Path=/; HttpOnly'],
        ['Set-Cookie', '_redirect_intent=abc; Path=/'],
      ],
    });

    expect(withTokenSafeStateCookieNames(response).headers.getSetCookie()).toEqual([
      '_session=e30%3D; Path=/; HttpOnly',
      '_redirect_intent=abc; Path=/',
    ]);
  });

  test('renames only the cookie whose name carries a ":"', () => {
    const response = new Response(null, {
      headers: [
        ['Set-Cookie', '_session=e30%3D; Path=/'],
        ['Set-Cookie', 'oauth2:id=state=s&s=v; Path=/'],
      ],
    });

    expect(withTokenSafeStateCookieNames(response).headers.getSetCookie()).toEqual([
      '_session=e30%3D; Path=/',
      'oauth2_id=state=s&s=v; Path=/',
    ]);
  });
});
