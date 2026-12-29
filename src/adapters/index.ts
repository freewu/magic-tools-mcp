import type { AppMeta, OpMeta, ParamMeta } from '../types';
import * as b64 from './Base64';
import * as url from './URL';
import * as hash from './Hash';
import * as sql from './SQLFormatter';
import * as num from './NumberConvert';
import * as b64img from './Base64Image';
import * as qr from './QRCodeGenerator';
import * as crypto from './crypto';
import * as pbkdf2 from './PBKDF2';
import * as pinyin from './PinyinConvert';
import * as barcode from './BarcodeGenerator';
import * as zip from './ZipExtract';

const p = (name: string, type: string, optional = false, def?: string): ParamMeta => ({
  name, type, optional, ...(def !== undefined ? { default: def } : {}),
});
const op = (name: string, doc: string, params: ParamMeta[], returns = '', extra: Partial<OpMeta> = {}): OpMeta => ({
  name, doc, params, returns, ...extra,
});

export const adapterModules: Record<string, Record<string, any>> = {
  Base64: b64.module,
  URL: url.module,
  Hash: hash.module,
  HmacHash: hash.module,
  SQLFormatter: sql.module,
  NumberConvert: num.module,
  RC4Crypto: crypto.rc4Module,
  RabbitCrypto: crypto.rabbitModule,
  DESCrypto: crypto.desModule,
  TripleDESCrypto: crypto.tripleDesModule,
  AESCrypto: crypto.aesModule,
  Base64Image: b64img.module,
  QRCodeGenerator: qr.module,
  PBKDF2Calc: pbkdf2.module,
  PinyinConvert: pinyin.module,
  BarcodeGenerator: barcode.module,
  ZipExtract: zip.module,
};

const cipherParams = (gcm = false, rabbit = false): ParamMeta[] => {
  if (rabbit) {
    return [
      p('plainText', 'string'), p('passphrase', 'string'), p('iv', 'string', true, "''"),
      p('code', "'Base64' | 'HEX'", true, "'Base64'"),
    ];
  }
  const base = [
    p('plainText', 'string'), p('passphrase', 'string'),
    p('opts', '{ mode?: string; padding?: string; code?: "Base64" | "HEX"; iv?: string }', true, '{}'),
  ];
  return base;
};

export const adapterCatalog: AppMeta[] = [
  {
    key: 'Base64', name: 'Base64 编解码', type: 'codec', icon: '', dir: 'Base64', hasLib: false, constants: [],
    operations: [
      op('encode', 'Base64 编码字符串 (urlSafe=true 使用 URL 安全字符集且去掉填充)', [p('text','string'), p('urlSafe','boolean',true,'false')], 'string'),
      op('decode', 'Base64 解码为字符串', [p('text','string')], 'string'),
      op('encodeBytes', '字节数组编码为 Base64', [p('bytes','Uint8Array'), p('urlSafe','boolean',true,'false')], 'string'),
      op('decodeToBytes', 'Base64 解码为字节数组', [p('text','string')], 'Uint8Array'),
    ],
  },
  {
    key: 'URL', name: 'URL 编解码', type: 'codec', icon: '', dir: 'URL', hasLib: false, constants: [],
    operations: [
      op('encodeComponent', 'encodeURIComponent 编码', [p('text','string')], 'string'),
      op('decodeComponent', 'decodeURIComponent 解码', [p('text','string')], 'string'),
      op('encodeURI', 'encodeURI 编码 (保留 :/?&= 等保留字符)', [p('text','string')], 'string'),
      op('decodeURI', 'decodeURI 解码', [p('text','string')], 'string'),
      op('parseUrl', '解析 URL 各组成部分与查询参数', [p('url','string'), p('base','string',true)], 'object'),
    ],
  },
  {
    key: 'Hash', name: 'Hash 摘要', type: 'crypto', icon: '', dir: 'Hash', hasLib: true, constants: [],
    operations: [
      op('hashAll', '计算 MD5(32/16位)/SHA1/SHA224/SHA256/SHA384/SHA512/SHA3/RipeMD160/SM3 摘要', [
        p('value','string'), p('uppercase','boolean',true,'false'), p('trim','boolean',true,'true'),
      ], 'HashAll'),
      op('hmacAll', '计算 HMAC 摘要 (md5/sha1/sha224/sha256/sha384/sha512/sha3/ripemd160)', [
        p('value','string'), p('passphrase','string'), p('uppercase','boolean',true,'false'), p('trim','boolean',true,'true'),
      ], 'HmacAll'),
    ],
  },
  {
    key: 'HmacHash', name: 'HMAC 摘要', type: 'crypto', icon: '', dir: 'HmacHash', hasLib: true, constants: [],
    operations: [
      op('hmacAll', '计算 HMAC 摘要 (md5/sha1/sha224/sha256/sha384/sha512/sha3/ripemd160)', [
        p('value','string'), p('passphrase','string'), p('uppercase','boolean',true,'false'), p('trim','boolean',true,'true'),
      ], 'HmacAll'),
    ],
  },
  {
    key: 'SQLFormatter', name: 'SQL 格式化', type: 'formatter', icon: '', dir: 'SQLFormatter', hasLib: true, constants: [],
    operations: [
      op('formatSql', '格式化 SQL 语句 (language 如 mysql/postgresql/sqlite, keywordCase, indentStyle)', [
        p('sql','string'), p('language','string',true,"'mysql'"), p('keywordCase',"'upper' | 'lower' | 'preserve'",true,"'upper'"), p('indentStyle',"'standard' | 'tabularLeft' | 'tabularRight'",true,"'standard'"),
      ], 'string'),
    ],
  },
  {
    key: 'NumberConvert', name: '进制转换', type: 'convert', icon: '', dir: 'NumberConvert', hasLib: true, constants: [],
    operations: [
      op('numberConvert', '数字进制转换 (numberType: DEC/BIN/OCT/HEX; grouped=true 时分组输出)', [
        p('value','string'), p('numberType','string',true,"'DEC'"), p('uppercase','boolean',true,'false'), p('grouped','boolean',true,'false'),
      ], '{ dec, bin, oct, hex }'),
    ],
  },
  {
    key: 'RC4Crypto', name: 'RC4 加解密', type: 'crypto', icon: '', dir: 'RC4Crypto', hasLib: true, constants: [],
    operations: [
      op('encryptText', 'RC4 加密 (code: Base64/HEX)', [p('plainText','string'), p('passphrase','string'), p('code',"'Base64' | 'HEX'",true,"'Base64'")], 'string'),
      op('decryptText', 'RC4 解密 (code: Base64/HEX)', [p('cipherText','string'), p('passphrase','string'), p('code',"'Base64' | 'HEX'",true,"'Base64'")], 'string'),
    ],
  },
  {
    key: 'RabbitCrypto', name: 'Rabbit 加解密', type: 'crypto', icon: '', dir: 'RabbitCrypto', hasLib: true, constants: [],
    operations: [
      op('encryptText', 'Rabbit 加密 (需要 16 字节 passphrase 与 8 字节 iv; code: Base64/HEX)', [p('plainText','string'), p('passphrase','string'), p('iv','string',true,"''"), p('code',"'Base64' | 'HEX'",true,"'Base64'")], 'string'),
      op('decryptText', 'Rabbit 解密', [p('cipherText','string'), p('passphrase','string'), p('iv','string',true,"''"), p('code',"'Base64' | 'HEX'",true,"'Base64'")], 'string'),
    ],
  },
  {
    key: 'DESCrypto', name: 'DES 加解密', type: 'crypto', icon: '', dir: 'DESCrypto', hasLib: true, constants: [],
    operations: [
      op('encryptText', 'DES 加密 (opts: mode/padding/code/iv)', cipherParams(), 'string'),
      op('decryptText', 'DES 解密 (opts: mode/padding/code/iv)', [
        p('cipherText','string'), p('passphrase','string'), p('opts','{ mode?: string; padding?: string; code?: "Base64" | "HEX"; iv?: string }',true,'{}'),
      ], 'string'),
    ],
  },
  {
    key: 'TripleDESCrypto', name: '3DES 加解密', type: 'crypto', icon: '', dir: 'TripleDESCrypto', hasLib: true, constants: [],
    operations: [
      op('encryptText', 'TripleDES 加密 (opts: mode/padding/code/iv)', cipherParams(), 'string'),
      op('decryptText', 'TripleDES 解密 (opts: mode/padding/code/iv)', [
        p('cipherText','string'), p('passphrase','string'), p('opts','{ mode?: string; padding?: string; code?: "Base64" | "HEX"; iv?: string }',true,'{}'),
      ], 'string'),
    ],
  },
  {
    key: 'AESCrypto', name: 'AES 加解密', type: 'crypto', icon: '', dir: 'AESCrypto', hasLib: true, constants: [],
    operations: [
      op('encryptText', 'AES 加密, 支持 CBC/CFB/OFB/ECB/CTR/GCM 与多种填充 (opts: mode/padding/code/iv)', cipherParams(true), 'string'),
      op('decryptText', 'AES 解密, 支持 CBC/CFB/OFB/ECB/CTR/GCM', [
        p('cipherText','string'), p('passphrase','string'), p('opts','{ mode?: string; padding?: string; code?: "Base64" | "HEX"; iv?: string }',true,'{}'),
      ], 'string'),
    ],
  },
  {
    key: 'Base64Image', name: 'Base64 图片', type: 'image', icon: '', dir: 'Base64Image', hasLib: true, constants: [],
    operations: [
      op('fileToBase64', '读取图片文件并转为 base64 Data URL', [p('filePath','string')], 'string'),
      op('genImageSnippet', '由 base64 内容生成 img/css/base64 代码片段', [
        p('base64Value','string'), p('type',"'img' | 'css' | 'base64'",true,"'img'"), p('width','string',true,"''"), p('height','string',true,"''"), p('alt','string',true,"''"), p('showData','boolean',true,'true'),
      ], 'string'),
    ],
  },
  {
    key: 'PBKDF2Calc', name: 'PBKDF2 计算', type: 'crypto', icon: '', dir: 'PBKDF2Calc', hasLib: true, constants: [],
    operations: [
      op('pbkdf2', '计算 PBKDF2 派生密钥 (Hex 输出; keyLength 单位 bit; hashAlgo: MD5/SHA1/SHA224/SHA256/SHA384/SHA512/SHA3/RIPEMD160)', [
        p('value','string'), p('salt','string'), p('iterations','number',true,'1000'), p('keyLength','number',true,'128'), p('hashAlgo','string',true,"'SHA256'"), p('uppercase','boolean',true,'false'),
      ], 'string'),
    ],
  },
  {
    key: 'PinyinConvert', name: '中文转拼音', type: 'convert', icon: '', dir: 'PinyinConvert', hasLib: true, constants: [],
    operations: [
      op('toPinyin', '中文转拼音 (toneType: symbol/num/none; type: string/array)', [
        p('text','string'), p('toneType',"'symbol' | 'num' | 'none'",true,"'symbol'"), p('type',"'string' | 'array'",true,"'string'"), p('separator','string',true,"' '"),
      ], 'string | string[]'),
    ],
  },
  {
    key: 'BarcodeGenerator', name: '条形码生成', type: 'generator', icon: '', dir: 'BarcodeGenerator', hasLib: true, constants: [],
    operations: [
      op('generateBarcodeSvg', '生成条形码 SVG (format: CODE128/EAN13/EAN8/UPC/CODE39/ITF14/ITF/MSI/pharmacode)', [
        p('value','string'), p('format','string',true,"'CODE128'"), p('barWidth','number',true,'2'), p('barHeight','number',true,'100'), p('showText','boolean',true,'true'), p('lineColor','string',true,"'#000000'"), p('backgroundColor','string',true,"'#ffffff'"),
      ], 'string'),
      op('generateBarcodePng', '生成条形码 PNG Data URL', [
        p('value','string'), p('format','string',true,"'CODE128'"), p('barWidth','number',true,'2'), p('barHeight','number',true,'100'), p('showText','boolean',true,'true'), p('lineColor','string',true,"'#000000'"), p('backgroundColor','string',true,"'#ffffff'"),
      ], 'Promise<string>'),
    ],
  },
  {
    key: 'ZipExtract', name: 'ZIP 解压', type: 'codec', icon: '', dir: 'ZipExtract', hasLib: true, constants: [],
    operations: [
      op('listZip', '列出 zip 压缩包条目 (source: zip 文件路径或 base64)', [p('source','string'), p('sourceType',"'auto' | 'base64' | 'path'",true,"'auto'")], 'Promise<entry[]>'),
      op('readZipEntry', '读取 zip 中单个文件内容', [p('source','string'), p('entryPath','string'), p('sourceType',"'auto' | 'base64' | 'path'",true,"'auto'"), p('as',"'base64' | 'utf8'",true,"'base64'")], 'Promise<string>'),
      op('extractZip', '解压 zip 到 targetDir (为空则返回 base64 内容)', [p('source','string'), p('targetDir','string',true,"''"), p('include','string[]',true,'[]'), p('sourceType',"'auto' | 'base64' | 'path'",true,"'auto'")], 'Promise<object>'),
    ],
  },
  {
    key: 'QRCodeGenerator', name: '二维码生成', type: 'generator', icon: '', dir: 'QRCodeGenerator', hasLib: true, constants: [],
    operations: [
      op('generateQrSvg', '生成二维码 SVG 字符串', [p('value','string'), p('size','number',true,'160'), p('level',"'L' | 'M' | 'Q' | 'H'",true,"'M'"), p('color','string',true,"'#000000'"), p('bgColor','string',true,"'#ffffff'")], 'Promise<string>'),
      op('generateQrDataUrl', '生成二维码 Data URL (format: png/svg)', [p('value','string'), p('size','number',true,'160'), p('level',"'L' | 'M' | 'Q' | 'H'",true,"'M'"), p('color','string',true,"'#000000'"), p('bgColor','string',true,"'#ffffff'"), p('format',"'png' | 'svg'",true,"'png'")], 'Promise<string>'),
      op('generateQrMatrix', '生成二维码 0/1 矩阵', [p('value','string'), p('level',"'L' | 'M' | 'Q' | 'H'",true,"'M'")], 'Promise<number[][]>'),
    ],
  },
];
