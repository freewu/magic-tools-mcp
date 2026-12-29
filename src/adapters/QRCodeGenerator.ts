import QRCode from 'qrcode';

export const module = {
  /** 生成二维码 SVG 字符串 */
  async generateQrSvg(value: string, size = 160, level: 'L' | 'M' | 'Q' | 'H' = 'M', color = '#000000', bgColor = '#ffffff'): Promise<string> {
    return QRCode.toString(value, {
      type: 'svg', width: size,
      errorCorrectionLevel: level,
      color: { dark: color, light: bgColor },
      margin: 1,
    });
  },
  /** 生成二维码 Data URL (format: png 或 svg) */
  async generateQrDataUrl(value: string, size = 160, level: 'L' | 'M' | 'Q' | 'H' = 'M', color = '#000000', bgColor = '#ffffff', format: 'png' | 'svg' = 'png'): Promise<string> {
    if (format === 'svg') {
      const svg = await QRCode.toString(value, {
        type: 'svg', width: size, errorCorrectionLevel: level,
        color: { dark: color, light: bgColor }, margin: 1,
      });
      return 'data:image/svg+xml;base64,' + Buffer.from(svg, 'utf8').toString('base64');
    }
    return QRCode.toDataURL(value, {
      type: 'image/png', width: size, errorCorrectionLevel: level,
      color: { dark: color, light: bgColor }, margin: 1,
    });
  },
  /** 生成二维码矩阵 (0/1 二维数组) */
  async generateQrMatrix(value: string, level: 'L' | 'M' | 'Q' | 'H' = 'M'): Promise<number[][]> {
    const qr = QRCode.create(value, { errorCorrectionLevel: level });
    const size = qr.modules.size;
    const data = qr.modules.data;
    const rows: number[][] = [];
    for (let y = 0; y < size; y++) {
      const row: number[] = [];
      for (let x = 0; x < size; x++) row.push(data[y * size + x] ? 1 : 0);
      rows.push(row);
    }
    return rows;
  },
};
