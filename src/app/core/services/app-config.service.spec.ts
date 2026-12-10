import { TestBed } from '@angular/core/testing';

import { AppConfigService } from './app-config.service';

describe('AppConfigService', () => {
  afterEach(() => vi.restoreAllMocks());

  it('has no API URL before the config is loaded', () => {
    expect(TestBed.inject(AppConfigService).apiUrl).toBe('');
  });

  it('loads the API URL from /config.json', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ apiUrl: 'https://api.test' })));
    const config = TestBed.inject(AppConfigService);

    await config.load();

    expect(fetch).toHaveBeenCalledWith('/config.json');
    expect(config.apiUrl).toBe('https://api.test');
  });

  it.each([
    ['missing', undefined, []],
    ['empty', '', []],
    [
      'a list with spaces',
      ' https://a.gasquez.fr, https://b.gasquez.fr ,',
      ['https://a.gasquez.fr', 'https://b.gasquez.fr'],
    ],
  ])('splits the return URL origins (%s)', async (_, returnUrlOrigins, expected) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ apiUrl: 'https://api.test', returnUrlOrigins })),
    );
    const config = TestBed.inject(AppConfigService);

    await config.load();

    expect(config.returnUrlOrigins).toEqual(expected);
  });

  it.each([
    ['missing', undefined, ''],
    ['set', 'https://planning.gasquez.fr', 'https://planning.gasquez.fr'],
  ])('reads the Planning URL (%s)', async (_, planningUrl, expected) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ apiUrl: 'https://api.test', planningUrl })),
    );
    const config = TestBed.inject(AppConfigService);

    await config.load();

    expect(config.planningUrl).toBe(expected);
  });

  it.each([
    ['missing', undefined, ''],
    ['set', 'https://motdit.gasquez.fr', 'https://motdit.gasquez.fr'],
  ])('reads the Mot Dit URL (%s)', async (_, motditUrl, expected) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ apiUrl: 'https://api.test', motditUrl })),
    );
    const config = TestBed.inject(AppConfigService);

    await config.load();

    expect(config.motditUrl).toBe(expected);
  });
});
