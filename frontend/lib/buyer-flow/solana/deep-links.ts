export function phantomBrowseUrl(url: string): string {
  return `https://phantom.app/ul/browse/${encodeURIComponent(url)}`;
}

export function solflareBrowseUrl(url: string): string {
  return `https://solflare.com/ul/v1/browse/${encodeURIComponent(url)}`;
}
