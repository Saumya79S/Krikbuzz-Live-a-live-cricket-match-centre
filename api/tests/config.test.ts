import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('environment configuration', () => {
  it('uses defaults for omitted values', async () => {
    vi.stubEnv('PORT', '');
    vi.stubEnv('SIM_ENABLED', '');

    const { config } = await import('../src/config');

    expect(config.port).toBe(4000);
    expect(config.simEnabled).toBe(true);
    expect(config.dbMode).toBe('memory');
  });

  it('fails startup with a clear error for invalid values', async () => {
    vi.stubEnv('PORT', 'not-a-port');
    vi.stubEnv('DB_MODE', 'remote');

    await expect(import('../src/config')).rejects.toThrow(/Invalid environment configuration:[\s\S]*PORT:[\s\S]*DB_MODE:/);
  });

  it('requires secure JWT and admin credentials in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('JWT_SECRET', 'short-secret');
    vi.stubEnv('ADMIN_PASSWORD', 'Admin@123');

    await expect(import('../src/config')).rejects.toThrow(/JWT_SECRET:[\s\S]*ADMIN_PASSWORD:/);
  });

  it('rejects insecure HTTP CricAPI endpoints', async () => {
    vi.stubEnv('CRICAPI_BASE_URL', 'http://api.cricapi.com/v1');

    await expect(import('../src/config')).rejects.toThrow(/CRICAPI_BASE_URL: must use HTTPS/);
  });
});
