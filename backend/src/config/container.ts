import { Container } from 'inversify';
import { TYPES } from './types.js';
import { IUserRepository } from '@core/ports/user.repository.port.js';
import { IUserService } from '@core/ports/user.repository.port.js';
import { DrizzleUserRepository } from '@adapters/drizzle/user.repository.js';
import { UserService } from '@core/services/user.service.js';
import { logger } from '@middleware/logger.middleware.js';

const container = new Container();

container.bind<IUserRepository>(TYPES.UserRepository).to(DrizzleUserRepository).inSingletonScope();
container.bind<IUserService>(TYPES.UserService).to(UserService).inSingletonScope();
container.bind(TYPES.Logger).toConstantValue(logger);

export { container };