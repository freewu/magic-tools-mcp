import bwipjs from 'bwip-js';

const FORMAT_MAP: Record<string, string> = {
  CODE128: 'code128', CODE128A: 'code128', CODE128B: 'code128', CODE128C: 'code128',
  EAN13: 'ean13', EAN8: 'ean8', UPC: 'upca', CODE39: 'code39',
  ITF14: 'interleaved2of5', ITF: 'interleaved2of5',
  MSI: 'msi', MSI10: 'msi', MSI11: 'msi', MSI1010: 'msi', MSI1110: 'msi',
  pharmacode: 'pharmacode',
};

export const module = {
  /** 生成条形码 SVG 字符串 (format 与 jsbarcode 格式名一致: CODE128/EAN13/EAN8/UPC/CODE39/ITF14/ITF/MSI/pharmacode) */
  generateBarcodeSvg(value: string, format = 'CODE128', barWidth = 2, barHeight = 100, showText = true, lineColor = '#000000', backgroundColor = '#ffffff'): string {
    const bcid = FORMAT_MAP[format] || FORMAT_MAP[format.toUpperCase()] || 'code128';
    return bwipjs.toSVG({
      bcid,
      text: value,
      scale: barWidth,
      height: barHeight / 25,
      includetext: showText,
      textxalign: 'center',
      barcolor: lineColor.replace('#', ''),
      backgroundcolor: backgroundColor.replace('#', ''),
    } as any);
  },
  /** 生成条形码 PNG Data URL */
  async generateBarcodePng(value: string, format = 'CODE128', barWidth = 2, barHeight = 100, showText = true, lineColor = '#000000', backgroundColor = '#ffffff'): Promise<string> {
    const bcid = FORMAT_MAP[format] || FORMAT_MAP[format.toUpperCase()] || 'code128';
    const png = await (bwipjs as any).toBuffer({
      bcid, text: value, scale: barWidth, height: barHeight / 25, includetext: showText,
      textxalign: 'center', barcolor: lineColor.replace('#', ''), backgroundcolor: backgroundColor.replace('#', ''),
    } as any);
    return 'data:image/png;base64,' + Buffer.from(png).toString('base64');
  },
};
