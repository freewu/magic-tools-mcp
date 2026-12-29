declare module 'bwip-js' {
  interface BarcodeOptions {
    bcid: string;
    text: string;
    scale?: number;
    height?: number;
    includetext?: boolean;
    textxalign?: string;
    barcolor?: string;
    backgroundcolor?: string;
    [key: string]: any;
  }
  const bwipjs: {
    toSVG(opts: BarcodeOptions): string;
    toBuffer(opts: BarcodeOptions): Promise<Uint8Array>;
  };
  export default bwipjs;
}
