export const module = {
  encodeComponent(text: string): string { return encodeURIComponent(text); },
  decodeComponent(text: string): string { return decodeURIComponent(text); },
  encodeURI(text: string): string { return encodeURI(text); },
  decodeURI(text: string): string { return decodeURI(text); },
  parseUrl(url: string, base?: string) {
    const u = base ? new URL(url, base) : new URL(url);
    return {
      href: u.href, protocol: u.protocol, host: u.host, hostname: u.hostname,
      port: u.port, pathname: u.pathname, search: u.search, hash: u.hash,
      origin: u.origin,
      searchParams: Object.fromEntries(u.searchParams.entries()),
    };
  },
};
