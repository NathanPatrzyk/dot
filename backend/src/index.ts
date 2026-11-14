import 'reflect-metadata';
import express, { Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { logger, createRequestLogger } from './middleware/logger.middleware.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { userRoutes } from './routes/user.routes.js';
import { container } from './config/container.js';
import { TYPES } from './config/types.js';
import { IUserService } from '@core/ports/user.repository.port.js';

const app: Express = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(createRequestLogger());

const limiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: {
    statusCode: 429,
    error: 'Too Many Requests',
    message: 'Too many requests from this IP, please try again later',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.use('/api', userRoutes);

const swaggerDocument = await generateSwaggerDoc();
app.use(env.SWAGGER_PATH, swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(notFoundHandler);
app.use(errorHandler);

async function generateSwaggerDoc() {
  const { generateSwaggerSpec } = await import('./adapters/swagger/generate.js');
  return generateSwaggerSpec();
}

export async function createApp() {
  return app;
}

async function startServer() {
  try {
    const userService = container.get<IUserService>(TYPES.UserService);
    await userService.getAll({ page: 1, limit: 1 });
    logger.info('Database connection verified');
  } catch (error) {
    logger.error({ err: error }, 'Database connection failed');
  }

  app.listen(env.PORT, env.HOST, () => {
    logger.info(`Server running on http://${env.HOST}:${env.PORT}`);
    logger.info(`Swagger docs available at http://${env.HOST}:${env.PORT}${env.SWAGGER_PATH}`);
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await startServer();
}

export { app };