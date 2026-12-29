import fs from 'node:fs';
import path from 'node:path';

const MIME: Record<string, string> = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.bmp': 'image/bmp', '.ico': 'image/x-icon',
};

export const module = {
  /** 把图片文件读取为 base64 Data URL */
  fileToBase64(filePath: string): string {
    const buf = fs.readFileSync(filePath);
    const mime = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    return `data:${mime};base64,${buf.toString('base64')}`;
  },
  /** 由 base64 图片内容生成指定使用场景的代码 (type: img | css | base64) */
  genImageSnippet(base64Value: string, type: 'img' | 'css' | 'base64' = 'img', width = '', height = '', alt = '', showData = true): string {
    const v = base64Value.trim();
    if (v === '') return '';
    switch (type) {
      case 'base64':
        return showData ? 'data:image/png;base64,' + v : v;
      case 'css':
        return `url("${v}");`;
      case 'img': {
        let p = '';
        if (width) p += `width="${width}" `;
        if (height) p += `height="${height}" `;
        if (alt) p += `alt="${alt}"`;
        return `<img ${p.trim()} src="${v}" />`;
      }
    }
  },
};
