// Utilitaires IPv4 / MAC
export const BROADCAST_MAC = 'ff:ff:ff:ff:ff:ff';

export function ipToInt(s) {
  if (typeof s !== 'string') return null;
  const p = s.trim().split('.');
  if (p.length !== 4) return null;
  let n = 0;
  for (const x of p) {
    if (!/^\d{1,3}$/.test(x)) return null;
    const v = Number(x);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n >>> 0;
}
export const intToIp = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
export const isValidIp = s => ipToInt(s) !== null;
export const and = (a, b) => (a & b) >>> 0;

export function isValidMask(s) {
  const n = ipToInt(s);
  if (n === null) return false;
  const inv = (~n) >>> 0;
  return (inv & (inv + 1)) === 0; // bits à 1 contigus à gauche
}
export function prefixOf(mask) {
  let n = ipToInt(mask), c = 0;
  while (n & 0x80000000) { c++; n = (n << 1) >>> 0; }
  return c;
}
export const networkOf = (ip, mask) => intToIp(and(ipToInt(ip), ipToInt(mask)));
export const broadcastOf = (ip, mask) => intToIp((and(ipToInt(ip), ipToInt(mask)) | (~ipToInt(mask) >>> 0)) >>> 0);
export const sameSubnet = (a, b, mask) => {
  const x = ipToInt(a), y = ipToInt(b), m = ipToInt(mask);
  return x !== null && y !== null && m !== null && and(x, m) === and(y, m);
};

export function randomMac() {
  const b = [0x02, ...Array.from({ length: 5 }, () => Math.floor(Math.random() * 256))];
  return b.map(x => x.toString(16).padStart(2, '0')).join(':');
}
