import CryptoJS from 'crypto-js';
import {
  aesGcmEncrypt, aesGcmDecrypt, bytesToHex, hexToBytes, bytesToBase64, base64ToBytes,
} from '../../vendor/magic-tools/src/App/AESCrypto/gcm';

const utf8Bytes = (s: string) => new TextEncoder().encode(s);

const MODES: Record<string, any> = {
  CBC: CryptoJS.mode.CBC,
  CFB: CryptoJS.mode.CFB,
  OFB: CryptoJS.mode.OFB,
  ECB: CryptoJS.mode.ECB,
  CTR: CryptoJS.mode.CTR,
  CTRGladman: (CryptoJS.mode as any).CTRGladman,
};
const PADDINGS: Record<string, any> = {
  Pkcs7: CryptoJS.pad.Pkcs7,
  AnsiX923: CryptoJS.pad.AnsiX923,
  Iso10126: CryptoJS.pad.Iso10126,
  Iso97971: CryptoJS.pad.Iso97971,
  ZeroPadding: CryptoJS.pad.ZeroPadding,
  NoPadding: CryptoJS.pad.NoPadding,
};

type CipherOpts = { mode?: string; padding?: string; code?: 'Base64' | 'HEX'; iv?: string };

function buildOpts(opts: CipherOpts = {}) {
  const mode = (opts.mode || 'CBC').toUpperCase();
  const padding = opts.padding || 'Pkcs7';
  const code: 'Base64' | 'HEX' = String(opts.code || 'Base64').toUpperCase() === 'HEX' ? 'HEX' : 'Base64';
  const iv = mode === 'ECB' ? '' : (opts.iv ?? '');
  return { mode, padding, code, iv };
}

function makeBlockCipher(cipher: any, supportsGcm = false) {
  return {
    /** 加密文本; mode: CBC/CFB/OFB/ECB/CTR/GCM, padding: Pkcs7/AnsiX923/Iso10126/Iso97971/ZeroPadding/NoPadding, code: Base64/HEX */
    encryptText(plainText: string, passphrase: string, opts: CipherOpts = {}): string {
      const { mode, padding, code, iv } = buildOpts(opts);
      if (supportsGcm && mode === 'GCM') {
        const out = aesGcmEncrypt(utf8Bytes(passphrase), utf8Bytes(iv), utf8Bytes(plainText));
        return code === 'HEX' ? bytesToHex(out) : bytesToBase64(out);
      }
      const value = cipher.encrypt(plainText, CryptoJS.enc.Utf8.parse(passphrase), {
        mode: MODES[mode] || CryptoJS.mode.CBC,
        padding: PADDINGS[padding] || CryptoJS.pad.Pkcs7,
        iv: CryptoJS.enc.Utf8.parse(iv),
      });
      return code === 'HEX' ? CryptoJS.enc.Hex.stringify(value.ciphertext) : CryptoJS.enc.Base64.stringify(value.ciphertext);
    },
    /** 解密文本 (密文编码与 encryptText 的 code 一致) */
    decryptText(cipherText: string, passphrase: string, opts: CipherOpts = {}): string {
      const { mode, padding, code, iv } = buildOpts(opts);
      if (supportsGcm && mode === 'GCM') {
        const data = code === 'HEX' ? hexToBytes(cipherText) : base64ToBytes(cipherText);
        const plain = aesGcmDecrypt(utf8Bytes(passphrase), utf8Bytes(iv), data);
        return new TextDecoder().decode(plain);
      }
      const value = cipher.decrypt(
        code === 'Base64' ? cipherText : CryptoJS.enc.Base64.stringify(CryptoJS.enc.Hex.parse(cipherText)),
        CryptoJS.enc.Utf8.parse(passphrase),
        {
          mode: MODES[mode] || CryptoJS.mode.CBC,
          padding: PADDINGS[padding] || CryptoJS.pad.Pkcs7,
          iv: CryptoJS.enc.Utf8.parse(iv),
        },
      );
      return value.toString(CryptoJS.enc.Utf8);
    },
  };
}

export const aesModule = makeBlockCipher(CryptoJS.AES, true);
export const desModule = makeBlockCipher(CryptoJS.DES);
export const tripleDesModule = makeBlockCipher(CryptoJS.TripleDES);

export const rabbitModule = {
  /** Rabbit 加密 (passphrase 密钥 + iv 偏移量, code: Base64/HEX) */
  encryptText(plainText: string, passphrase: string, iv = '', code: 'Base64' | 'HEX' = 'Base64'): string {
    const value = CryptoJS.Rabbit.encrypt(plainText, CryptoJS.enc.Utf8.parse(passphrase), {
      iv: CryptoJS.enc.Utf8.parse(iv),
    });
    return code.toUpperCase() === 'HEX'
      ? CryptoJS.enc.Hex.stringify(value.ciphertext)
      : CryptoJS.enc.Base64.stringify(value.ciphertext);
  },
  decryptText(cipherText: string, passphrase: string, iv = '', code: 'Base64' | 'HEX' = 'Base64'): string {
    const input = code.toUpperCase() === 'HEX'
      ? CryptoJS.enc.Base64.stringify(CryptoJS.enc.Hex.parse(cipherText))
      : cipherText;
    const value = CryptoJS.Rabbit.decrypt(input, CryptoJS.enc.Utf8.parse(passphrase), {
      iv: CryptoJS.enc.Utf8.parse(iv),
    });
    return value.toString(CryptoJS.enc.Utf8);
  },
};

export const rc4Module = {
  /** RC4 加密 (passphrase 密钥, code: Base64/HEX) */
  encryptText(plainText: string, passphrase: string, code: 'Base64' | 'HEX' = 'Base64'): string {
    const value = CryptoJS.RC4.encrypt(plainText, CryptoJS.enc.Utf8.parse(passphrase));
    return code.toUpperCase() === 'HEX'
      ? CryptoJS.enc.Hex.stringify(value.ciphertext)
      : CryptoJS.enc.Base64.stringify(value.ciphertext);
  },
  decryptText(cipherText: string, passphrase: string, code: 'Base64' | 'HEX' = 'Base64'): string {
    const input = code.toUpperCase() === 'HEX'
      ? CryptoJS.enc.Base64.stringify(CryptoJS.enc.Hex.parse(cipherText))
      : cipherText;
    const value = CryptoJS.RC4.decrypt(input, CryptoJS.enc.Utf8.parse(passphrase));
    return value.toString(CryptoJS.enc.Utf8);
  },
};
