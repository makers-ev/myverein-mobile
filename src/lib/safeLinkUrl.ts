// Gate in front of every `Linking.openURL` for links that club admins typed in (club links, location links): only
// https:, mailto: and tel: may be opened. Everything else (javascript:, data:, vbscript:, file:, intent:, custom app
// schemes, scheme-less text) is refused, whatever the server stored. The check is case-insensitive and ignores
// whitespace and control characters inside the scheme, because browsers and OS handlers strip them too
// ("java\tscript:" is still javascript:).

// eslint-disable-next-line no-control-regex
const STRIPPED = /[\u0000-\u0020\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/g;

export function isSafeLinkUrl(url: unknown, options?: { allowHttp?: boolean }): boolean {
  if (typeof url !== 'string') return false;
  const normalized = url.replace(STRIPPED, '').toLowerCase();
  if (normalized.startsWith('https://') && normalized.length > 'https://'.length) return true;
  if (normalized.startsWith('mailto:') && normalized.length > 'mailto:'.length) return true;
  if (normalized.startsWith('tel:') && normalized.length > 'tel:'.length) return true;
  return !!options?.allowHttp && normalized.startsWith('http://') && normalized.length > 'http://'.length;
}
