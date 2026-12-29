import fs from 'node:fs';
import JSZip from 'jszip';

async function loadZip(source: string, sourceType: 'auto' | 'base64' | 'path' = 'auto'): Promise<JSZip> {
  let buf: Buffer;
  const isPath = sourceType === 'path' || (sourceType === 'auto' && !source.trim().startsWith('UEs') && fs.existsSync(source.trim()));
  if (isPath) buf = fs.readFileSync(source.trim());
  else buf = Buffer.from(source.trim(), 'base64');
  return JSZip.loadAsync(buf);
}

export const module = {
  /** 列出 zip 压缩包内容 (source 可为 zip 文件路径或 base64 字符串) */
  async listZip(source: string, sourceType: 'auto' | 'base64' | 'path' = 'auto') {
    const zip = await loadZip(source, sourceType);
    const entries: any[] = [];
    zip.forEach((relativePath, entry: any) => {
      entries.push({
        path: relativePath,
        isDir: !!entry.dir,
        size: entry._data?.uncompressedSize ?? 0,
        compressedSize: entry._data?.compressedSize ?? 0,
        date: entry.date ? entry.date.toISOString() : undefined,
      });
    });
    return entries;
  },
  /** 读取 zip 中单个条目的内容 */
  async readZipEntry(source: string, entryPath: string, sourceType: 'auto' | 'base64' | 'path' = 'auto', as: 'base64' | 'utf8' = 'base64') {
    const zip = await loadZip(source, sourceType);
    const entry = zip.file(entryPath);
    if (!entry) throw new Error(`条目不存在: ${entryPath}`);
    return as === 'utf8' ? await entry.async('string') : await entry.async('base64');
  },
  /** 解压 zip; 指定 targetDir 时写出文件并返回文件列表, 否则返回各文件 base64 内容 */
  async extractZip(source: string, targetDir = '', include: string[] = [], sourceType: 'auto' | 'base64' | 'path' = 'auto') {
    const zip = await loadZip(source, sourceType);
    const files: any[] = [];
    const entries = Object.values(zip.files) as any[];
    for (const entry of entries) {
      if (entry.dir) continue;
      if (include.length > 0 && !include.some((p) => entry.name === p || entry.name.startsWith(p.replace(/\/?$/, '/')))) continue;
      if (targetDir) {
        const dest = `${targetDir.replace(/[\\/]+$/, '')}/${entry.name}`;
        fs.mkdirSync(dest.substring(0, Math.max(dest.lastIndexOf('/'), dest.lastIndexOf('\\'))), { recursive: true });
        fs.writeFileSync(dest, await entry.async('nodebuffer'));
        files.push({ path: entry.name, dest });
      } else {
        files.push({ path: entry.name, base64: await entry.async('base64') });
      }
    }
    return { count: files.length, files };
  },
};
