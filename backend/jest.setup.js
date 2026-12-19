// Safe placeholder settings so the config check passes in unit tests.
// Real values (or a TEST_DATABASE_URL for the API tests) still win when set.
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'test-access-secret';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret';
if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgres://test:test@127.0.0.1:5432/test';
}
if (!process.env.REDIS_URL && !process.env.KV_URL) process.env.REDIS_URL = 'redis://127.0.0.1:6379';
