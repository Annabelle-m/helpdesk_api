import "reflect-metadata";
import { dataSource } from "./config/data-source";
import { appConfig } from "./config/env";
import { createLogger } from "../shared/infrastructure/logging/pino-logger";
import { TypeOrmUserRepository } from "../modules/users/infrastructure/persistence/typeorm-user.repository";
import { BcryptPasswordHasher } from "../shared/infrastructure/security/bcrypt-password-hasher";
import { passwordRule } from "../modules/users/presentation/http/user.schemas";
import type { UserRole } from "../shared/domain/actor";

/**
 * Comptes de démonstration (développement uniquement), lus dans `.env` :
 * DEMO_ADMIN_EMAIL / DEMO_ADMIN_PASSWORD et DEMO_USER_EMAIL / DEMO_USER_PASSWORD.
 * Idempotent : ne modifie jamais un compte existant.
 */
const DEMO_ACCOUNTS: { name: string; email?: string; password?: string; role: UserRole }[] = [
  { name: "Admin Démo", email: process.env.DEMO_ADMIN_EMAIL, password: process.env.DEMO_ADMIN_PASSWORD, role: "ADMIN" },
  { name: "Utilisateur Démo", email: process.env.DEMO_USER_EMAIL, password: process.env.DEMO_USER_PASSWORD, role: "USER" }
];

const logger = createLogger("seed-demo");

if (appConfig.isProduction) {
  logger.error("Les comptes de démo sont interdits en production.");
  process.exit(1);
}

const hasher = new BcryptPasswordHasher();

const accounts = DEMO_ACCOUNTS.flatMap(({ email, password, ...rest }) => {
  const check = passwordRule.safeParse(password);
  if (!email || !check.success) {
    logger.warn(`Ignoré (email ou mot de passe manquant/invalide dans .env) : ${rest.role}`);
    return [];
  }
  return [{ ...rest, email, password: check.data }];
});

await dataSource.initialize();

try {
  const users = new TypeOrmUserRepository(dataSource);

  for (const { password, ...account } of accounts) {
    if (await users.findByEmail(account.email)) {
      logger.info(`Déjà présent, inchangé : ${account.email}`);
      continue;
    }
    await users.create({ ...account, passwordHash: await hasher.hash(password), active: true });
    logger.info(`Créé : ${account.email} (${account.role})`);
  }
} finally {
  await dataSource.destroy();
}
