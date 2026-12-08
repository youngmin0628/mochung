import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * 방명록 삭제용 비밀번호 해시. 추가 패키지 없이 Node 내장 crypto의 scrypt를 쓴다.
 * (SHA-256 + 솔트보다 무차별 대입에 강한 키 유도 함수)
 * 저장 형식: scrypt$<salt hex>$<hash hex>
 */
const KEY_LENGTH = 32;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
