import { Router, Request, Response, NextFunction } from 'express';
import { container } from '../config/container.js';
import { TYPES } from '../config/types.js';
import { IUserService } from '@core/ports/user.repository.port.js';
import { validateDto, validateQueryDto, validateParamsDto } from '../middleware/validation.middleware.js';
import { CreateUserInputDto, UpdateUserInputDto, UserParamsDto, UserListQueryDto } from '@core/dtos/user.dto.js';
import { db } from '../adapters/drizzle/connection.js';
import { users } from '../adapters/drizzle/schema.js';

const router: Router = Router();
const userService = container.get<IUserService>(TYPES.UserService);

router.get('/health', async (_req, res) => {
  try {
    await db.select({ id: users.id }).from(users).limit(1);
    res.json({
      status: 'ok',
      timestamp: new Date(),
      version: '1.0.0',
      details: { database: 'connected', memory: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB` },
    });
  } catch {
    res.status(503).json({
      status: 'error',
      timestamp: new Date(),
      version: '1.0.0',
      details: { database: 'disconnected' },
    });
  }
});

router.post(
  '/users',
  validateDto(CreateUserInputDto),
  async (req, res, next) => {
    try {
      const user = await userService.create(req.body);
      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  '/users',
  validateQueryDto(UserListQueryDto),
  async (req, res, next) => {
    try {
      const users = await userService.getAll(req.query as UserListQueryDto);
      res.json(users);
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  '/users/:id',
  validateParamsDto(UserParamsDto),
  async (req, res, next) => {
    try {
      const user = await userService.getById(req.params.id);
      if (!user) {
        return res.status(404).json({
          statusCode: 404,
          error: 'Not Found',
          message: 'User not found',
          path: req.path,
          timestamp: new Date(),
        });
      }
      res.json(user);
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/users/:id',
  validateParamsDto(UserParamsDto),
  validateDto(UpdateUserInputDto),
  async (req, res, next) => {
    try {
      const user = await userService.update(req.params.id, req.body);
      res.json(user);
    } catch (error) {
      next(error);
    }
  }
);

router.delete(
  '/users/:id',
  validateParamsDto(UserParamsDto),
  async (req, res, next) => {
    try {
      const result = await userService.delete(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

export { router as userRoutes };