import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUserRepository } from '../../../core/repositories/user.repository.interface.js';
import { User } from '../../../core/entities/user.entity.js';
import { UserOrmEntity } from '../entities/user.orm-entity.js';
import { UserMapper } from '../../../application/mappers/user.mapper.js';
import { OAuthProvider } from '../../../shared/enums/oauth-provider.enum.js';

@Injectable()
export class UserTypeOrmRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly repository: Repository<UserOrmEntity>,
  ) {}

  async findById(id: string): Promise<User | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? UserMapper.toDomain(entity) : null;
  }

  async findAll(): Promise<User[]> {
    const entities = await this.repository.find();
    return entities.map((e) => UserMapper.toDomain(e));
  }

  async findByEmail(email: string): Promise<User | null> {
    const entity = await this.repository.findOne({ where: { email } });
    return entity ? UserMapper.toDomain(entity) : null;
  }

  async findByOAuthId(provider: string, oauthId: string): Promise<User | null> {
    const entity = await this.repository.findOne({
      where: { oauthProvider: provider as OAuthProvider, oauthId },
    });
    return entity ? UserMapper.toDomain(entity) : null;
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await this.repository.count({ where: { email } });
    return count > 0;
  }

  async save(user: User): Promise<User> {
    const ormEntity = UserMapper.toOrmEntity(user);
    const saved = await this.repository.save(ormEntity);
    return UserMapper.toDomain(saved);
  }

  async update(id: string, entity: Partial<User>): Promise<User> {
    const ormEntity = UserMapper.toOrmEntity(entity as User);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _id, ...updateData } = ormEntity;
    await this.repository.update(id, updateData);
    const updated = await this.repository.findOneOrFail({ where: { id } });
    return UserMapper.toDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
