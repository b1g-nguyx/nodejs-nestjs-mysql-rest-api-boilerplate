import { User } from '../entities/user.entity.js';
import { IBaseRepository } from './base.repository.interface.js';

export interface IUserRepository extends IBaseRepository<User> {
  findByEmail(email: string): Promise<User | null>;
  findByOAuthId(provider: string, oauthId: string): Promise<User | null>;
  existsByEmail(email: string): Promise<boolean>;
}
