import "reflect-metadata";
import { dataSource } from "./config/data-source";
import { TypeOrmUserRepository } from "../modules/users/infrastructure/persistence/typeorm-user.repository";
import { passwordRule } from "../modules/users/presentation/http/user.schemas";
import { BcryptPasswordHasher } from "../shared/infrastructure/security/bcrypt-password-hasher";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME ?? "Admin";

const passwordCheck = passwordRule.safeParse(password);

if (!email || !passwordCheck.success) {
  console.error("ADMIN_EMAIL et un ADMIN_PASSWORD valide sont requis : 8 caractères min., minuscule, majuscule, chiffre et caractère spécial.");
  process.exit(1);
}

await dataSource.initialize();

try {
  const users = new TypeOrmUserRepository(dataSource);

  if (await users.findByEmail(email)) {
    console.error(`Un compte existe déjà pour ${email}.`);
    process.exitCode = 1;
  } else {
    const user = await users.create({
      name,
      email,
      passwordHash: await new BcryptPasswordHasher().hash(passwordCheck.data),
      role: "ADMIN",
      active: true
    });
    console.log(`Admin créé : ${user.email} (${user.id})`);
  }
} finally {
  await dataSource.destroy();
}
