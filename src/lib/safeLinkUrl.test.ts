import { isSafeLinkUrl } from './safeLinkUrl';

describe('isSafeLinkUrl', () => {
  it.each(['https://verein.de/cloud', 'HTTPS://Verein.de', 'mailto:vorstand@verein.de', 'MAILTO:a@b.de', 'tel:+4930123456', '  https://verein.de  '])('allows %s', (url) => {
    expect(isSafeLinkUrl(url)).toBe(true);
  });

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'java\tscript:alert(1)',
    ' \u0000javascript:alert(1)',
    'data:text/html,<script>1</script>',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    'http://verein.de',
    'intent://x#Intent;end',
    'verein.de/cloud',
    '',
    'https://',
    'mailto:',
  ])('refuses %j', (url) => {
    expect(isSafeLinkUrl(url)).toBe(false);
  });

  it('refuses non-strings', () => {
    expect(isSafeLinkUrl(null)).toBe(false);
    expect(isSafeLinkUrl(undefined)).toBe(false);
    expect(isSafeLinkUrl(42)).toBe(false);
  });

  it('allows http only on request, never the dangerous schemes', () => {
    expect(isSafeLinkUrl('http://alt.verein.de', { allowHttp: true })).toBe(true);
    expect(isSafeLinkUrl('HTTP://alt.verein.de', { allowHttp: true })).toBe(true);
    for (const url of ['javascript:alert(1)', 'data:text/html,x', 'vbscript:x', 'file:///x']) {
      expect(isSafeLinkUrl(url, { allowHttp: true })).toBe(false);
    }
  });
});
