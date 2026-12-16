import { ApiError } from './api';
import { clubLinkErrorKey, linkSubtitle, moveId, toLinkCategory } from './clubLinks';

jest.mock('@/auth/auth-client', () => ({ authClient: {}, backendUrl: 'http://test' }));

describe('clubLinks helpers', () => {
  it('derives the subtitle', () => {
    expect(linkSubtitle('https://cloud.verein.de/s/abc?x=1')).toBe('cloud.verein.de');
    expect(linkSubtitle('https://user@verein.de:8443/x')).toBe('verein.de');
    expect(linkSubtitle('mailto:vorstand@verein.de?subject=Hi')).toBe('vorstand@verein.de');
    expect(linkSubtitle('tel:+4930123')).toBe('+4930123');
  });

  it('moves an id one step and stops at the ends', () => {
    expect(moveId(['a', 'b', 'c'], 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveId(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'c', 'b']);
    expect(moveId(['a', 'b', 'c'], 0, -1)).toBeNull();
    expect(moveId(['a', 'b', 'c'], 2, 1)).toBeNull();
  });

  it('falls back to other for an unknown category', () => {
    expect(toLinkCategory('cloud')).toBe('cloud');
    expect(toLinkCategory('whatever')).toBe('other');
  });

  it('maps the form-fixable errors only', () => {
    expect(clubLinkErrorKey(new ApiError(409, 'CONFLICT', 'x', { code: 'link_limit_reached' }))).toBe('verein.links.error.limit');
    expect(clubLinkErrorKey(new ApiError(422, 'INVALID', 'x'))).toBe('verein.links.error.invalid');
    expect(clubLinkErrorKey(new ApiError(403, 'FORBIDDEN', 'x'))).toBeNull();
    expect(clubLinkErrorKey(new Error('x'))).toBeNull();
  });
});
