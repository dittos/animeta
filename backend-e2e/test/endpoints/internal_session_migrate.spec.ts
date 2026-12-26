import { createHash, createHmac } from 'crypto';
import { getTestUtils, HttpStatus, TestUtils, UserDto } from '../utils';

let utils: TestUtils
beforeAll(async () => utils = await getTestUtils())
afterAll(() => utils.close())

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const LEGACY_SALT = 'django.contrib.sessions.backends.signed_cookies';

function encodeBase62(value: number): string {
  if (value === 0) return BASE62[0];
  let result = '';
  let x = value;
  while (x > 0) {
    result = BASE62[x % BASE62.length] + result;
    x = Math.floor(x / BASE62.length);
  }
  return result;
}

function decodeBase62(value: string): number {
  let result = 0;
  for (const ch of value) {
    result = result * BASE62.length + BASE62.indexOf(ch);
  }
  return result;
}

function base64url(value: Buffer): string {
  return value.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Mirrors the Django-compatible legacy Signer using the e2e secret.
function createLegacySessionKey(userId: string, issuedAtMs: number): string {
  const secret = 'secret';
  const payload = base64url(Buffer.from(JSON.stringify({ _auth_user_id: userId })));
  const value = `${payload}:${encodeBase62(Math.floor(issuedAtMs / 1000))}`;
  const keyHash = createHash('sha1').update(LEGACY_SALT + 'signer' + secret).digest();
  const signature = base64url(createHmac('sha1', keyHash).update(value).digest());
  return `${value}:${signature}`;
}

test('migrates a valid legacy session without extending its expiry', async () => {
  const user = await utils.factory.newUser()
  const issuedAtMs = Date.now()
  const legacySessionKey = createLegacySessionKey(user.id.toString(), issuedAtMs)
  expect(legacySessionKey.startsWith('v2.')).toBe(false)

  // Legacy token is accepted while phase-one fallback is enabled.
  const currentUserRes = await utils.getHttpClientWithSessionKey(legacySessionKey)
    .call('/api/v5/getCurrentUser', {})
  expect(currentUserRes.statusCode).toBe(200)

  const res = await utils.getHttpClientWithHeaders({
    'x-animeta-api-key': 'akakak',
  }).call('/api/internal/v1/session/migrate', {
    sessionKey: legacySessionKey,
  })
  expect(res.statusCode).toBe(200)
  const { sessionKey, expiryMs } = res.json()
  expect(sessionKey.startsWith('v2.')).toBe(true)
  expect(expiryMs).toBeGreaterThan(0)

  const verified = await utils.getHttpClientWithSessionKey(sessionKey)
    .call('/api/v5/getCurrentUser', {})
  expect(verified.statusCode).toBe(200)
  expect((verified.json() as UserDto).id).toBe(user.id.toString())

  // The migrated token keeps the original issue time.
  const migratedIssuedAtMs = decodeBase62(sessionKey.split('.')[1]) * 1000
  expect(migratedIssuedAtMs).toBe(Math.floor(issuedAtMs / 1000) * 1000)
})

test('requires internal api key', async () => {
  const user = await utils.factory.newUser()
  const legacySessionKey = createLegacySessionKey(user.id.toString(), Date.now())
  const res = await utils.getHttpClient().call('/api/internal/v1/session/migrate', {
    sessionKey: legacySessionKey,
  })
  expect(res.statusCode).toBe(HttpStatus.UNAUTHORIZED)
})

test('rejects invalid session keys', async () => {
  const client = utils.getHttpClientWithHeaders({
    'x-animeta-api-key': 'akakak',
  })
  {
    const res = await client.call('/api/internal/v1/session/migrate', {
      sessionKey: 'not-a-session',
    })
    expect(res.statusCode).toBe(HttpStatus.BAD_REQUEST)
  }
  {
    const res = await client.call('/api/internal/v1/session/migrate', {
      sessionKey: '',
    })
    expect(res.statusCode).toBe(HttpStatus.BAD_REQUEST)
  }
})
