import { z } from 'zod';

const schema = z.object({
  PORT: z.string().default('3000'),

  DATABASE_URL: z.string().trim().min(1),

  MAIL_PASS: z.string().min(1),
  MAIL_U: z.string().trim().toLowerCase().min(1),

  JWT_SECRET: z.string(),

  GOOGLE_CLIENT_ID: z.string(),

  REDIS_HOST: z.string(),
  REDIS_PORT: z.string().default('6379'),
  REDIS_PASSWORD: z.string(),

  S3_REGION: z.string().default(''),
  S3_BUCKET_NAME: z.string().default(''),
  S3_ACCESS_KEY:z.string().default(''),
  S3_SECRET_KEY: z.string().default(''),
});

const parsed = schema.parse(process.env);

export const env = {
  db: {
    url: parsed.DATABASE_URL,
  },
  nodemailer: {
    user: parsed.MAIL_U,
    pass: parsed.MAIL_PASS,
  },
  google: {
    webClientId: parsed.GOOGLE_CLIENT_ID,
    iosClientId: parsed.GOOGLE_CLIENT_ID,
  },
  redis: {
    host: parsed.REDIS_HOST,
    port: Number(parsed.REDIS_PORT),
    password: parsed.REDIS_PASSWORD,
  },
  jwt: {
    secret: parsed.JWT_SECRET,
  },
  aws:{
    secretKey:parsed.S3_SECRET_KEY,
    accessKey:parsed.S3_ACCESS_KEY,
    region:parsed.S3_REGION,
    bucketName:parsed.S3_BUCKET_NAME,
  },

};