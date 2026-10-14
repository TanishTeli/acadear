import { describe, expect, it } from 'vitest';
import { allowServiceWorker } from './pwa';
describe('Acadear installation safety', () => {
  it('registers only on production top-level pages', () => {
    expect(allowServiceWorker(true, 'acadear.example', false, '')).toBe(true);
    expect(allowServiceWorker(false, 'localhost', false, '')).toBe(false);
    expect(allowServiceWorker(true, 'acadear.example', true, '')).toBe(false);
  });
  it('refuses preview hosts and the kill switch', () => {
    for (const host of ['id-preview--abc.lovable.app', 'preview--abc.lovable.app', 'a.lovableproject.com', 'lovableproject-dev.com', 'beta.lovable.dev']) {
      expect(allowServiceWorker(true, host, false, '')).toBe(false);
    }
    expect(allowServiceWorker(true, 'acadear.example', false, '?sw=off')).toBe(false);
  });
});