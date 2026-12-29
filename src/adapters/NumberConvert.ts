function translateDecimal(value: string, numberType: string): number {
  switch (numberType) {
    case 'BIN': return Number('0b' + value);
    case 'OCT': return Number('0o' + value);
    case 'HEX': return Number('0x' + value);
  }
  return Number(value);
}

export const module = {
  /** 数字进制转换: numberType 为 DEC / BIN / OCT / HEX, 返回 dec/bin/oct/hex 四种进制结果 */
  numberConvert(value: string, numberType = 'DEC', uppercase = false, grouped = false) {
    const n = translateDecimal(value.replaceAll(' ', ''), numberType.toUpperCase());
    if (Number.isNaN(n)) throw new Error('输入的数据格式错误!!!');
    const fmt = (s: string) => (uppercase ? s.toUpperCase() : s.toLowerCase());
    let bin = n.toString(2);
    let oct = n.toString(8);
    let dec = n.toString();
    let hex = fmt(n.toString(16));
    if (grouped) {
      const g = (s: string, size: number, sep = ' ') => s.replace(new RegExp(`(.{${size}})`, 'g'), `$1${sep}`).trim();
      bin = g(bin, 4);
      oct = g(oct, 3);
      dec = g(dec, 3);
      hex = g(hex, 4);
    }
    return { dec, bin, oct, hex };
  },
};
