import { IsEmail, IsString, MinLength, MaxLength, IsOptional, IsUUID, Matches } from 'class-validator';
import { Expose, Type } from 'class-transformer';

// Simple decorators for documentation (tsoa-compatible)
function ApiProperty(options: Record<string, unknown> = {}) {
  return function (_target: object, _propertyKey: string | symbol) {
    // Metadata stored for swagger generation
  };
}

function ApiPropertyOptional(options: Record<string, unknown> = {}) {
  return ApiProperty({ ...options, required: false });
}

export class CreateUserInputDto {
  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  @Expose()
  public email!: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Expose()
  public name!: string;

  @ApiProperty({ example: 'securePassword123' })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Expose()
  public password!: string;
}

export class UpdateUserInputDto {
  @ApiPropertyOptional({ example: 'john@example.com' })
  @IsOptional()
  @IsEmail()
  @Expose()
  public email?: string;

  @ApiPropertyOptional({ example: 'John Doe Updated' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  @Expose()
  public name?: string;
}

export class UserParamsDto {
  @ApiProperty({ example: 'clx123abc456def789ghi' })
  @Matches(/^[a-z0-9]{20,30}$|^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)
  @Expose()
  public id!: string;
}

export class UserListQueryDto {
  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @Expose()
  public page?: number = 1;

  @ApiPropertyOptional({ example: 10, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @Expose()
  public limit?: number = 10;

  @ApiPropertyOptional({ example: 'john' })
  @IsOptional()
  @IsString()
  @Expose()
  public search?: string;
}

export class UserOutputDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @Expose()
  public id!: string;

  @ApiProperty({ example: 'john@example.com' })
  @Expose()
  public email!: string;

  @ApiProperty({ example: 'John Doe' })
  @Expose()
  public name!: string;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  @Expose()
  public createdAt!: Date;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  @Expose()
  public updatedAt!: Date;
}

export class UserListOutputDto {
  @ApiProperty({ type: [UserOutputDto] })
  @Expose()
  @Type(() => UserOutputDto)
  public data!: UserOutputDto[];

  @ApiProperty({ example: 1 })
  @Expose()
  public page!: number;

  @ApiProperty({ example: 10 })
  @Expose()
  public limit!: number;

  @ApiProperty({ example: 100 })
  @Expose()
  public total!: number;

  @ApiProperty({ example: 10 })
  @Expose()
  public totalPages!: number;
}

export class DeleteUserOutputDto {
  @ApiProperty({ example: true })
  @Expose()
  public success!: boolean;

  @ApiProperty({ example: 'User deleted successfully' })
  @Expose()
  public message!: string;
}

export class HealthOutputDto {
  @ApiProperty({ example: 'ok' })
  @Expose()
  public status!: string;

  @ApiProperty({ example: '2024-01-15T10:30:00.000Z' })
  @Expose()
  public timestamp!: Date;

  @ApiProperty({ example: '1.0.0' })
  @Expose()
  public version!: string;

  @ApiProperty({ example: { database: 'connected', memory: '45MB' } })
  @Expose()
  public details!: Record<string, unknown>;
}

export class ErrorOutputDto {
  @ApiProperty({ example: 400 })
  @Expose()
  public statusCode!: number;

  @ApiProperty({ example: 'Bad Request' })
  @Expose()
  public error!: string;

  @ApiProperty({ example: 'Validation failed' })
  @Expose()
  public message!: string | string[];

  @ApiPropertyOptional({ example: '/api/users' })
  @Expose()
  @IsOptional()
  public path?: string;

  @ApiPropertyOptional({ example: '2024-01-15T10:30:00.000Z' })
  @Expose()
  @IsOptional()
  public timestamp?: Date;
}