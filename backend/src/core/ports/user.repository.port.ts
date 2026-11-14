import { User } from '../entities/user.entity.js';
import { CreateUserInputDto, UpdateUserInputDto, UserListQueryDto, UserListOutputDto, UserOutputDto } from '../dtos/user.dto.js';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(query: UserListQueryDto): Promise<UserListOutputDto>;
  create(user: User): Promise<User>;
  update(id: string, data: Partial<User>): Promise<User | null>;
  delete(id: string): Promise<boolean>;
  exists(id: string): Promise<boolean>;
}

export interface IUserService {
  getById(id: string): Promise<UserOutputDto | null>;
  getAll(query: UserListQueryDto): Promise<UserListOutputDto>;
  create(input: CreateUserInputDto): Promise<UserOutputDto>;
  update(id: string, input: UpdateUserInputDto): Promise<UserOutputDto | null>;
  delete(id: string): Promise<{ success: boolean; message: string }>;
}