import { checkPassword, CheckPasswordResult, makePassword, PBKDF2, PBKDF2PasswordHasher } from "./hashers"

const LEGACY_HASH = "pbkdf2_sha256$100000$STGJzGsYzTOu$93vfFP97sA+QvEbmkda8OCFneuoa+xlK6CwfTh/+vV0="

test('checkPassword with legacy iterations requests update', async () => {
  expect(await checkPassword("test", LEGACY_HASH))
    .toBe(CheckPasswordResult.CORRECT_BUT_MUST_UPDATE)
})

test('checkPassword rejects wrong password with legacy iterations', async () => {
  expect(await checkPassword("wrong", LEGACY_HASH))
    .toBe(CheckPasswordResult.INCORRECT)
})

test('checkPassword accepts current hash without update', async () => {
  const encoded = await makePassword("test", Buffer.from("STGJzGsYzTOu"))
  expect(encoded.startsWith("pbkdf2_sha256$600000$")).toBe(true)
  expect(await checkPassword("test", encoded)).toBe(CheckPasswordResult.CORRECT)
})

test('PBKDF2 uses low iterations in e2e mode', async () => {
  const original = process.env.ANIMETA_E2E
  process.env.ANIMETA_E2E = 'true'
  try {
    const e2e = new PBKDF2PasswordHasher()
    const encoded = await e2e.encode('test', Buffer.from('STGJzGsYzTOu'))
    expect(encoded.split('$')[1]).toBe('1000')
    expect(PBKDF2.mustUpdate(encoded)).toBe(true)
    expect(e2e.mustUpdate(encoded)).toBe(false)
  } finally {
    if (original === undefined) delete process.env.ANIMETA_E2E
    else process.env.ANIMETA_E2E = original
  }
})

test('makePassword uses current iterations', async () => {
  const encoded = await makePassword("test", Buffer.from("STGJzGsYzTOu"), PBKDF2)
  expect(encoded.split('$')[1]).toBe("600000")
  expect(encoded.length).toBeLessThanOrEqual(128)
})
