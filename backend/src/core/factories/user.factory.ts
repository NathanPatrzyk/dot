import { User } from '../entities/user.entity.js';
import { CreateUserInputDto, UserOutputDto, UserListOutputDto, UserListQueryDto } from '../dtos/user.dto.js';

export class UserFactory {
  static createEntity(input: CreateUserInputDto, passwordHash: string): User {
    return User.create({
      email: input.email,
      name: input.name,
      passwordHash,
    });
  }

  static createOutputDto(user: User): UserOutputDto {
    const publicUser = user.toPublic();
    return {
      id: publicUser.id,
      email: publicUser.email,
      name: publicUser.name,
      createdAt: publicUser.createdAt,
      updatedAt: publicUser.updatedAt,
    };
  }

  static createListOutputDto(
    users: User[],
    query: UserListQueryDto,
    total: number
  ): UserListOutputDto {
    return {
      data: users.map(this.createOutputDto),
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      total,
      totalPages: Math.ceil(total / (query.limit ?? 10)),
    };
  }
}

export class DtoFactory {
  static createUserOutputDto(user: User): UserOutputDto {
    return UserFactory.createOutputDto(user);
  }

  static createUserListOutputDto(
    users: User[],
    query: UserListQueryDto,
    total: number
  ): UserListOutputDto {
    return UserFactory.createListOutputDto(users, query, total);
  }
}