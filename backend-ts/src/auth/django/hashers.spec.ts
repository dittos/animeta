import { checkPassword, CheckPasswordResult, makePassword, PBKDF2 } from "./hashers"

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

test('makePassword uses current iterations', async () => {
  const encoded = await makePassword("test", Buffer.from("STGJzGsYzTOu"), PBKDF2)
  expect(encoded.split('$')[1]).toBe("600000")
  expect(encoded.length).toBeLessThanOrEqual(128)
})
