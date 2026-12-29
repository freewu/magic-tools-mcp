import CryptoJS from 'crypto-js';
import { sm3 } from '../../vendor/magic-tools/src/App/Hash/sm3';

type HashAll = {
  md5: string; md516: string; sha1: string; sha256: string; sha512: string;
  sha3: string; sha224: string; sha384: string; ripemd160: string; sm3: string;
};

export const module = {
  /** 计算文本的 MD5 / SHA1 / SHA256 / SHA512 / SHA3 / SHA224 / SHA384 / RipeMD160 / SM3 摘要 */
  hashAll(value: string, uppercase = false, trim = true): HashAll {
    const v = trim ? value.trim() : value;
    const f = (s: string) => (uppercase ? s.toUpperCase() : s.toLowerCase());
    const md5 = f(CryptoJS.MD5(v).toString());
    return {
      md5,
      md516: f(md5.substring(8, 24)),
      sha1: f(CryptoJS.SHA1(v).toString()),
      sha256: f(CryptoJS.SHA256(v).toString()),
      sha512: f(CryptoJS.SHA512(v).toString()),
      sha3: f(CryptoJS.SHA3(v).toString()),
      sha224: f(CryptoJS.SHA224(v).toString()),
      sha384: f(CryptoJS.SHA384(v).toString()),
      ripemd160: f(CryptoJS.RIPEMD160(v).toString()),
      sm3: f(sm3(v)),
    };
  },
  /** 计算文本的 HMAC 摘要 (md5/sha1/sha224/sha256/sha384/sha512/sha3/ripemd160) */
  hmacAll(value: string, passphrase: string, uppercase = false, trim = true) {
    const v = trim ? value.trim() : value;
    const f = (s: string) => (uppercase ? s.toUpperCase() : s.toLowerCase());
    const key = passphrase;
    return {
      md5: f(CryptoJS.HmacMD5(v, key).toString()),
      sha1: f(CryptoJS.HmacSHA1(v, key).toString()),
      sha224: f(CryptoJS.HmacSHA224(v, key).toString()),
      sha256: f(CryptoJS.HmacSHA256(v, key).toString()),
      sha384: f(CryptoJS.HmacSHA384(v, key).toString()),
      sha512: f(CryptoJS.HmacSHA512(v, key).toString()),
      sha3: f(CryptoJS.HmacSHA3(v, key).toString()),
      ripemd160: f(CryptoJS.HmacRIPEMD160(v, key).toString()),
    };
  },
};
