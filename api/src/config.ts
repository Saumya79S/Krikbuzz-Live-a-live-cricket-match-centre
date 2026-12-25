import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const numberEnv = (fallback: number, min: number, max = Number.MAX_SAFE_INTEGER) =>
  z.preprocess(
    (value) => (typeof value !== 'string' || value.trim() === '' ? fallback : Number(value)),
    z.number().int().min(min).max(max),
  );

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: numberEnv(4000, 1, 65535),
    DB_MODE: z.preprocess(
      (value) => (typeof value === 'string' && value.trim() ? value.trim().toLowerCase() : undefined),
      z.enum(['mongo', 'mongodb', 'memory']).optional(),
    ),
    MONGODB_URI: z
      .string()
      .default('')
      .refine((value) => !value || /^mongodb(\+srv)?:\/\//.test(value), 'must be a mongodb:// or mongodb+srv:// URI'),
    REDIS_URL: z.string().default(''),
    UPSTASH_REDIS_URL: z.string().default(''),
    UPSTASH_REDIS_REST_URL: z.string().default(''),
    UPSTASH_REDIS_REST_TOKEN: z.string().default(''),
    JWT_SECRET: z.string().default('krikbuzz-dev-secret-change-me'),
    JWT_EXPIRES_IN: z.string().min(1).default('7d'),
    ADMIN_EMAIL: z.string().email().default('admin@krikbuzz.live'),
    ADMIN_PASSWORD: z.string().min(1).default('Admin@123'),
    ADMIN_NAME: z.string().min(1).default('Krikbuzz Admin'),
    GEMINI_API_KEY: z.string().default(''),
    GEMINI_MODEL: z.string().min(1).default('gemini-2.5-flash'),
    GEMINI_TIMEOUT_MS: numberEnv(8000, 1),
    GEMINI_RPM: numberEnv(10, 1),
    GEMINI_CACHE_TTL_MS: numberEnv(600_000, 0),
    GEMINI_QUEUE_WAIT_MS: numberEnv(3_000, 0),
    SIM_ENABLED: z.preprocess(
      (value) =>
        typeof value === 'string' && value.trim()
          ? value.trim().toLowerCase()
          : 'true',
      z.enum(['true', 'false']).transform((value) => value === 'true'),
    ),
    SIM_INTERVAL_MS: numberEnv(3000, 1),
    MATCH_ID: z.string().min(1).default('demo'),
    CRICAPI_KEY: z.string().default(''),
    CRICAPI_BASE_URL: z
      .string()
      .url()
      .refine((value) => new URL(value).protocol === 'https:', 'must use HTTPS')
      .default('https://api.cricapi.com/v1'),
    CRICAPI_TIMEOUT_MS: numberEnv(6000, 1),
    CRICAPI_POLL_MS: numberEnv(300_000, 1),
    CRICAPI_DAILY_LIMIT: numberEnv(100, 1),
    CRICAPI_BUFFER: numberEnv(5, 0),
    GOOGLE_CLIENT_ID: z.string().default(''),
  })
  .superRefine((env, context) => {
    if (env.DB_MODE === 'mongo' || env.DB_MODE === 'mongodb') {
      if (!env.MONGODB_URI) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['MONGODB_URI'],
          message: 'is required when DB_MODE is mongo',
        });
      }
    }

    if (env.NODE_ENV === 'production') {
      if (!env.MONGODB_URI || env.DB_MODE === 'memory') {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['DB_MODE'],
          message: 'must use MongoDB in production to persist application data',
        });
      }
      if (env.JWT_SECRET === 'krikbuzz-dev-secret-change-me' || env.JWT_SECRET.length < 32) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_SECRET'],
          message: 'must be set to a unique secret with at least 32 characters in production',
        });
      }
      if (env.ADMIN_PASSWORD === 'Admin@123' || env.ADMIN_PASSWORD.length < 12) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['ADMIN_PASSWORD'],
          message: 'must be changed to at least 12 characters in production',
        });
      }
    }
  });

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const details = result.error.issues
    .map((issue) => `  ${issue.path.join('.') || 'environment'}: ${issue.message}`)
    .join('\n');
  throw new Error(`Invalid environment configuration:\n${details}`);
}

const env = result.data;
const dbMode =
  env.DB_MODE === 'memory'
    ? 'memory'
    : env.DB_MODE === 'mongo' || env.DB_MODE === 'mongodb' || env.MONGODB_URI
      ? 'mongo'
      : 'memory';

export const config = {
  nodeEnv: env.NODE_ENV,
  port: env.PORT,
  dbMode,
  mongoUri: env.MONGODB_URI,
  // Upstash gives a TCP URL (rediss://) and a REST pair. The TCP URL drives
  // pub/sub, the lock and the limiter; REST is the serverless fallback.
  redisUrl: env.REDIS_URL || env.UPSTASH_REDIS_URL,
  upstashRestUrl: env.UPSTASH_REDIS_REST_URL,
  upstashRestToken: env.UPSTASH_REDIS_REST_TOKEN,
  jwtSecret: env.JWT_SECRET,
  jwtExpiresIn: env.JWT_EXPIRES_IN,
  adminEmail: env.ADMIN_EMAIL.toLowerCase(),
  adminPassword: env.ADMIN_PASSWORD,
  adminName: env.ADMIN_NAME,
  geminiApiKey: env.GEMINI_API_KEY,
  geminiModel: env.GEMINI_MODEL,
  geminiTimeoutMs: env.GEMINI_TIMEOUT_MS,
  // Free tier allows a handful of requests per minute. Keep every AI call under this.
  geminiRpm: env.GEMINI_RPM,
  geminiCacheTtlMs: env.GEMINI_CACHE_TTL_MS,
  geminiQueueWaitMs: env.GEMINI_QUEUE_WAIT_MS,
  simEnabled: env.SIM_ENABLED,
  simIntervalMs: env.SIM_INTERVAL_MS,
  demoMatchId: env.MATCH_ID,
  // ── CricAPI (cricketdata.org) live scores ────────────────────────────────
  cricapiKey: env.CRICAPI_KEY,
  cricapiBaseUrl: env.CRICAPI_BASE_URL,
  cricapiTimeoutMs: env.CRICAPI_TIMEOUT_MS,
  // 5 minutes = 12 requests/hour. With 95 usable calls/day this lasts ~8 hours.
  cricapiPollMs: env.CRICAPI_POLL_MS,
  cricapiDailyLimit: env.CRICAPI_DAILY_LIMIT,
  // Stop before the hard limit so the demo match never loses its feed.
  cricapiBuffer: env.CRICAPI_BUFFER,
  // ── Google Sign-In (optional) ────────────────────────────────────────────
  googleClientId: env.GOOGLE_CLIENT_ID,
  isTest: env.NODE_ENV === 'test',
};

export type AppConfig = typeof config;
