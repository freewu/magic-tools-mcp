import { pinyin } from 'pinyin-pro';

export const module = {
  /** 转换中文为拼音 (与界面一致, 默认带声调符号, 空格分隔; toneType: symbol/num/none; type: string/array) */
  toPinyin(text: string, toneType: 'symbol' | 'num' | 'none' = 'symbol', type: 'string' | 'array' = 'string', separator = ' '): string | string[] {
    return pinyin(text, { toneType: toneType as any, type: type as any, separator, nonZh: 'consecutive' }) as any;
  },
};
