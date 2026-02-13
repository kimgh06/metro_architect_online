import { createHmac } from 'crypto';

const HMAC_SECRET = process.env.HMAC_SECRET || 'dev-hmac-secret';

export function generateHmac(data: string): string {
  return createHmac('sha256', HMAC_SECRET).update(data).digest('hex');
}

export function verifyHmac(data: string, hmac: string): boolean {
  const expected = generateHmac(data);
  return expected === hmac;
}
