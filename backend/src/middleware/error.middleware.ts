import { Request, Response, NextFunction } from 'express';
import { logger } from './logger.middleware.js';
import { ErrorOutputDto } from '@core/dtos/user.dto.js';
import { env } from '../config/env.js';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  public readonly errors: string[];

  constructor(errors: string[]) {
    super('Validation failed', 400);
    this.errors = errors;
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404);
  }
}

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): void {
  logger.error({ err: err.message, stack: err.stack, url: req.url }, 'Error occurred');

  if (err instanceof AppError) {
    const errorResponse: ErrorOutputDto = {
      statusCode: err.statusCode,
      error: err.statusCode === 400 ? 'Bad Request' : err.statusCode === 404 ? 'Not Found' : err.statusCode === 409 ? 'Conflict' : 'Internal Server Error',
      message: err.message,
      path: req.path,
      timestamp: new Date(),
    };

    if (err instanceof ValidationError) {
      errorResponse.message = err.errors;
    }

    res.status(err.statusCode).json(errorResponse);
    return;
  }

  const errorResponse: ErrorOutputDto = {
    statusCode: 500,
    error: 'Internal Server Error',
    message: env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred',
    path: req.path,
    timestamp: new Date(),
  };

  res.status(500).json(errorResponse);
}

export function notFoundHandler(req: Request, res: Response): void {
  const errorResponse: ErrorOutputDto = {
    statusCode: 404,
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
    path: req.path,
    timestamp: new Date(),
  };

  res.status(404).json(errorResponse);
}