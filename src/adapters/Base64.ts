import { Base64 as B64 } from 'js-base64';

export const module = {
  encode(text: string, urlSafe = false): string {
    return B64.encode(text, urlSafe);
  },
  decode(text: string): string {
    return B64.decode(text);
  },
  encodeBytes(bytes: Uint8Array, urlSafe = false): string {
    return B64.fromUint8Array(bytes, urlSafe);
  },
  decodeToBytes(text: string): Uint8Array {
    return B64.toUint8Array(text);
  },
};
