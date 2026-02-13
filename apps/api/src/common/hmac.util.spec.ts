import { generateHmac, verifyHmac } from './hmac.util';

describe('HMAC Utility', () => {
  it('should generate consistent HMAC for same input', () => {
    const data = '{"actions":[]}';
    const hmac1 = generateHmac(data);
    const hmac2 = generateHmac(data);
    expect(hmac1).toBe(hmac2);
  });

  it('should generate different HMAC for different input', () => {
    const hmac1 = generateHmac('data1');
    const hmac2 = generateHmac('data2');
    expect(hmac1).not.toBe(hmac2);
  });

  it('should verify correct HMAC', () => {
    const data = 'test-data';
    const hmac = generateHmac(data);
    expect(verifyHmac(data, hmac)).toBe(true);
  });

  it('should reject incorrect HMAC', () => {
    expect(verifyHmac('data', 'wrong-hmac')).toBe(false);
  });

  it('should reject tampered data', () => {
    const hmac = generateHmac('original');
    expect(verifyHmac('tampered', hmac)).toBe(false);
  });
});
