import "dotenv/config";
import { z } from "zod";

const DURATION = /^(\d+)(s|m|h|d)$/;
const UNIT_MS = { s: 1_000, m: 60_000, h: 3_600_000, d: 86_400_000 } as const;

const duration = z
  .string()
  .regex(DURATION, 'Durée invalide (attendu : nombre + s|m|h|d, ex. "15m").');

const secret = z
  .string()
  .min(32, "Le secret doit contenir au moins 32 caractères.");

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),

    DB_HOST: z.string().min(1).default("localhost"),
    DB_PORT: z.coerce.number().int().min(1).max(65535).default(5432),
    DB_USER: z.string().min(1),
    DB_PASSWORD: z.string().default(""),
    DB_NAME: z.string().min(1),
    DB_SSL: z.enum(["true", "false"]).default("false").transform((v) => v === "true"),
    DB_SYNCHRONIZE: z.enum(["true", "false"]).default("false").transform((v) => v === "true"),

    APP_URL: z.url().default("http://localhost:5173"),

    SMTP_HOST: z.string().min(1).default("localhost"),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(1025),
    SMTP_SECURE: z.enum(["true", "false"]).default("false").transform((v) => v === "true"),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    MAIL_FROM: z.string().min(3).default("Helpdesk <no-reply@helpdesk.local>"),

    JWT_ACCESS_SECRET: secret,
    JWT_REFRESH_SECRET: secret,
    JWT_ACCESS_EXPIRES_IN: duration.default("15m"),
    JWT_REFRESH_EXPIRES_IN: duration.default("7d"),
    PASSWORD_RESET_EXPIRES_IN: duration.default("1h")
  })
  .superRefine((env, ctx) => {
    if (env.JWT_ACCESS_SECRET === env.JWT_REFRESH_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["JWT_REFRESH_SECRET"],
        message: "Les secrets access et refresh doivent être différents."
      });
    }

    if (env.NODE_ENV === "production") {
      if (env.DB_SYNCHRONIZE) {
        ctx.addIssue({
          code: "custom",
          path: ["DB_SYNCHRONIZE"],
          message: "DB_SYNCHRONIZE=true est interdit en production (utiliser des migrations)."
        });
      }
      for (const name of ["SMTP_HOST", "APP_URL"] as const) {
        if (!process.env[name]) {
          ctx.addIssue({ code: "custom", path: [name], message: `${name} est obligatoire en production.` });
        }
      }
      if (!env.DB_PASSWORD) {
        ctx.addIssue({
          code: "custom",
          path: ["DB_PASSWORD"],
          message: "DB_PASSWORD est obligatoire en production."
        });
      }
    }
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".") || "env"} : ${issue.message}`)
    .join("\n");

  throw new Error(`Configuration d'environnement invalide :\n${problems}`);
}

const env = parsed.data;

const toMs = (value: string): number => {
  const [, amount, unit] = DURATION.exec(value)!;
  return Number(amount) * UNIT_MS[unit as keyof typeof UNIT_MS];
};

export const appConfig = Object.freeze({
  env: env.NODE_ENV,
  isProduction: env.NODE_ENV === "production",
  port: env.PORT,
  webUrl: env.APP_URL.replace(/\/$/, "")
});

export const mailConfig = Object.freeze({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  user: env.SMTP_USER,
  password: env.SMTP_PASSWORD,
  from: env.MAIL_FROM
});

export const databaseConfig = Object.freeze({
  host: env.DB_HOST,
  port: env.DB_PORT,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  ssl: env.DB_SSL,
  synchronize: env.DB_SYNCHRONIZE
});

export const jwtConfig = Object.freeze({
  access: {
    secret: env.JWT_ACCESS_SECRET,
    expiresIn: Math.floor(toMs(env.JWT_ACCESS_EXPIRES_IN) / 1000)
  },
  refresh: {
    secret: env.JWT_REFRESH_SECRET,
    expiresIn: Math.floor(toMs(env.JWT_REFRESH_EXPIRES_IN) / 1000),
    expiresInMs: toMs(env.JWT_REFRESH_EXPIRES_IN)
  }
});

export const passwordResetConfig = Object.freeze({
  expiresInMs: toMs(env.PASSWORD_RESET_EXPIRES_IN)
});
