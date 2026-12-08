import "reflect-metadata";
import { dataSource } from "./config/data-source";
import { appConfig, jwtConfig, mailConfig, passwordResetConfig } from "./config/env";
import { buildContainer } from "./container";
import { createApp } from "./app";
import { createLogger } from "../shared/infrastructure/logging/pino-logger";
import { registerEventListeners } from "./register-event-listeners";

const logger = createLogger("server");

try {
  await dataSource.initialize();

  const container = buildContainer(dataSource, { jwt: jwtConfig, mail: mailConfig, webUrl: appConfig.webUrl, passwordResetTtlMs: passwordResetConfig.expiresInMs });
  registerEventListeners(container.eventBus, container.handlers);

  createApp(container).listen(appConfig.port, () => {
    logger.info(`Server is running on http://localhost:${appConfig.port} (docs: /api/docs)`);
  });
} catch (error) {
  logger.error("Error starting the server", { error });
  process.exit(1);
}
