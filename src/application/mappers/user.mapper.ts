import { User } from '../../core/entities/user.entity.js';
import { UserResponseDto } from '../dtos/user-response.dto.js';
import { UserOrmEntity } from '../../infrastructure/database/entities/user.orm-entity.js';

export class UserMapper {
  static toResponseDto(user: User): UserResponseDto {
    const dto = new UserResponseDto();
    dto.id = user.id;
    dto.firstName = user.firstName;
    dto.lastName = user.lastName;
    dto.email = user.email.getValue();
    dto.role = user.role;
    dto.oauthProvider = user.oauthProvider;
    dto.isActive = user.isActive;
    dto.createdAt = user.createdAt;
    dto.updatedAt = user.updatedAt;
    return dto;
  }

  static toDomain(ormEntity: UserOrmEntity): User {
    return User.reconstitute({
      id: ormEntity.id,
      firstName: ormEntity.firstName,
      lastName: ormEntity.lastName,
      email: ormEntity.email,
      password: ormEntity.password,
      role: ormEntity.role,
      oauthProvider: ormEntity.oauthProvider,
      oauthId: ormEntity.oauthId,
      isActive: ormEntity.isActive,
      createdAt: ormEntity.createdAt,
      updatedAt: ormEntity.updatedAt,
    });
  }

  static toOrmEntity(user: User): UserOrmEntity {
    const ormEntity = new UserOrmEntity();
    ormEntity.id = user.id;
    ormEntity.firstName = user.firstName;
    ormEntity.lastName = user.lastName;
    ormEntity.email = user.email.getValue();
    ormEntity.password = user.password?.getValue() ?? null;
    ormEntity.role = user.role;
    ormEntity.oauthProvider = user.oauthProvider;
    ormEntity.oauthId = user.oauthId;
    ormEntity.isActive = user.isActive;
    ormEntity.createdAt = user.createdAt;
    ormEntity.updatedAt = user.updatedAt;
    return ormEntity;
  }
}
