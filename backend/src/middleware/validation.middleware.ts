import { Request, Response, NextFunction } from 'express';
import { validate, ValidationError as ClassValidatorError } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ValidationError } from './error.middleware.js';

function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function validateDto<T extends object>(dtoClass: new () => T) {
  return asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const dto = plainToInstance(dtoClass, req.body);
    const errors = await validate(dto as object, { whitelist: true, forbidNonWhitelisted: true });

    if (errors.length > 0) {
      const errorMessages = errors.flatMap((e: ClassValidatorError) =>
        e.constraints ? Object.values(e.constraints) : []
      );
      throw new ValidationError(errorMessages);
    }

    req.body = dto;
    next();
  });
}

export function validateQueryDto<T extends object>(dtoClass: new () => T) {
  return asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const dto = plainToInstance(dtoClass, req.query);
    const errors = await validate(dto as object, { whitelist: true, forbidNonWhitelisted: true });

    if (errors.length > 0) {
      const errorMessages = errors.flatMap((e: ClassValidatorError) =>
        e.constraints ? Object.values(e.constraints) : []
      );
      throw new ValidationError(errorMessages);
    }

    req.query = dto as any;
    next();
  });
}

export function validateParamsDto<T extends object>(dtoClass: new () => T) {
  return asyncHandler(async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const dto = plainToInstance(dtoClass, req.params);
    const errors = await validate(dto as object, { whitelist: true, forbidNonWhitelisted: true });

    if (errors.length > 0) {
      const errorMessages = errors.flatMap((e: ClassValidatorError) =>
        e.constraints ? Object.values(e.constraints) : []
      );
      throw new ValidationError(errorMessages);
    }

    req.params = dto as any;
    next();
  });
}