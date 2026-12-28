import { test, expect } from '@playwright/test';

/**
 * API-level checks with Playwright's APIRequestContext (no browser).
 * Sauce Demo is a static single-page app with no public REST API,
 * so these check the HTTP contract of what it serves. The same `request`
 * fixture is how you would test a real REST or GraphQL backend.
 */
test.describe('Site health (HTTP)', { tag: ['@api', '@smoke'] }, () => {
  test('home page responds with the app shell', async ({ request }) => {
    const response = await request.get('/');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/html');
    const html = await response.text();
    expect(html).toMatch(/<title>\s*Swag Labs\s*<\/title>/);
    expect(html).toContain('You need to enable JavaScript to run this app.');
  });

  test('home page asks search engines not to index it', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const robotsTag = html.match(/<meta[^>]*robots[^>]*>/i)?.[0];

    expect(robotsTag, 'robots meta tag').toBeDefined();
    expect(robotsTag).toContain('noindex');
  });

  test('every script the page references is served', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
    expect(scripts.length, 'scripts referenced by index.html').toBeGreaterThan(0);

    // Chained requests: each URL comes from the previous response.
    for (const src of scripts) {
      const asset = await request.get(src);
      expect(asset.status(), src).toBe(200);
      expect(asset.headers()['content-type'], src).toMatch(/javascript/);
    }
  });

  test('home page responds quickly', async ({ request }) => {
    const started = Date.now();
    const response = await request.get('/');
    const elapsedMs = Date.now() - started;

    expect(response.ok()).toBe(true);
    expect(elapsedMs, `home page took ${elapsedMs} ms`).toBeLessThan(5_000);
  });
});
