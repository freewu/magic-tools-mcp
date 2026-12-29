import CryptoJS from 'crypto-js';

const HASHERS: Record<string, any> = {
  MD5: CryptoJS.algo.MD5,
  SHA1: CryptoJS.algo.SHA1,
  SHA3: CryptoJS.algo.SHA3,
  SHA224: CryptoJS.algo.SHA224,
  SHA256: CryptoJS.algo.SHA256,
  SHA384: CryptoJS.algo.SHA384,
  SHA512: CryptoJS.algo.SHA512,
  RIPEMD160: CryptoJS.algo.RIPEMD160,
};

export const module = {
  /** 计算 PBKDF2 派生密钥 (Hex 输出; keyLength 单位 bit, 默认 128; hashAlgo: MD5/SHA1/SHA224/SHA256/SHA384/SHA512/SHA3/RIPEMD160) */
  pbkdf2(value: string, salt: string, iterations = 1000, keyLength = 128, hashAlgo = 'SHA256', uppercase = false): string {
    const r = CryptoJS.PBKDF2(value.trim(), salt, {
      keySize: keyLength / 8,
      iterations,
      hasher: HASHERS[hashAlgo.toUpperCase()] || CryptoJS.algo.SHA256,
    });
    const hex = CryptoJS.enc.Hex.stringify(r);
    return uppercase ? hex.toUpperCase() : hex.toLowerCase();
  },
};
