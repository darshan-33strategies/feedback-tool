import { test, expect } from '@playwright/test';

test.describe('Health Check', () => {
  test('API health endpoint returns healthy status', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.status()).toBe(200);

    const data = await response.json();
    expect(data.status).toBe('healthy');
    expect(data.checks.database).toBeDefined();
    expect(data.uptime).toBeGreaterThanOrEqual(0);
  });

  test('health endpoint returns expected structure', async ({ request }) => {
    const response = await request.get('/api/health');
    const data = await response.json();

    // Verify response structure
    expect(data).toHaveProperty('status');
    expect(data).toHaveProperty('timestamp');
    expect(data).toHaveProperty('version');
    expect(data).toHaveProperty('checks');
    expect(data).toHaveProperty('uptime');

    // Verify checks object structure
    expect(data.checks).toHaveProperty('database');
    expect(data.checks).toHaveProperty('supabase');
  });
});