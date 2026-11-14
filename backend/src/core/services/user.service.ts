import { injectable, inject } from 'inversify';
import { IUserRepository, IUserService } from '../ports/user.repository.port.js';
import { User } from '../entities/user.entity.js';
import { CreateUserInputDto, UpdateUserInputDto, UserListQueryDto, UserListOutputDto, UserOutputDto } from '../dtos/user.dto.js';
import { TYPES } from '../../config/types.js';
import { ConflictError, NotFoundError } from '../../middleware/error.middleware.js';

@injectable()
export class UserService implements IUserService {
  constructor(
    @inject(TYPES.UserRepository) private readonly userRepository: IUserRepository
  ) {}

  async getById(id: string): Promise<UserOutputDto | null> {
    const user = await this.userRepository.findById(id);
    return user ? this.mapToOutput(user) : null;
  }

  async getAll(query: UserListQueryDto): Promise<UserListOutputDto> {
    return this.userRepository.findAll(query);
  }

  async create(input: CreateUserInputDto): Promise<UserOutputDto> {
    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    const user = User.create({
      email: input.email,
      name: input.name,
      passwordHash: input.password,
    });

    const createdUser = await this.userRepository.create(user);
    return this.mapToOutput(createdUser);
  }

  async update(id: string, input: UpdateUserInputDto): Promise<UserOutputDto | null> {
    const exists = await this.userRepository.exists(id);
    if (!exists) {
      throw new NotFoundError('User not found');
    }

    if (input.email) {
      const existingUser = await this.userRepository.findByEmail(input.email);
      if (existingUser && existingUser.id !== id) {
        throw new ConflictError('Email already in use');
      }
    }

    const updatedUser = await this.userRepository.update(id, input);
    return updatedUser ? this.mapToOutput(updatedUser) : null;
  }

  async delete(id: string): Promise<{ success: boolean; message: string }> {
    const exists = await this.userRepository.exists(id);
    if (!exists) {
      throw new NotFoundError('User not found');
    }

    await this.userRepository.delete(id);
    return { success: true, message: 'User deleted successfully' };
  }

  private mapToOutput(user: User): UserOutputDto {
    const publicUser = user.toPublic();
    return {
      id: publicUser.id,
      email: publicUser.email,
      name: publicUser.name,
      createdAt: publicUser.createdAt,
      updatedAt: publicUser.updatedAt,
    };
  }
}