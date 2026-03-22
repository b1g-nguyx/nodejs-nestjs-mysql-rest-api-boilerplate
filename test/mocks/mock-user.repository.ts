import { IUserRepository } from '../../src/core/repositories/user.repository.interface.js';
import { User } from '../../src/core/entities/user.entity.js';

import { OAuthProvider } from '../../src/shared/enums/oauth-provider.enum.js';

export class MockUserRepository implements IUserRepository {
  private users: User[] = [];

  async findById(id: string): Promise<User | null> {
    return Promise.resolve(this.users.find((u) => u.id === id) ?? null);
  }

  async findAll(): Promise<User[]> {
    return Promise.resolve([...this.users]);
  }

  async findByEmail(email: string): Promise<User | null> {
    return Promise.resolve(this.users.find((u) => u.email.getValue() === email) ?? null);
  }

  async findByOAuthId(provider: string, oauthId: string): Promise<User | null> {
    return Promise.resolve(
      this.users.find(
        (u) => u.oauthProvider === (provider as unknown as OAuthProvider) && u.oauthId === oauthId,
      ) ?? null,
    );
  }

  async existsByEmail(email: string): Promise<boolean> {
    return Promise.resolve(this.users.some((u) => u.email.getValue() === email));
  }

  async save(user: User): Promise<User> {
    const index = this.users.findIndex((u) => u.id === user.id);
    if (index >= 0) {
      this.users[index] = user;
    } else {
      this.users.push(user);
    }
    return Promise.resolve(user);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async update(id: string, _entity: Partial<User>): Promise<User> {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new Error('User not found');
    return Promise.resolve(user);
  }

  async delete(id: string): Promise<void> {
    this.users = this.users.filter((u) => u.id !== id);
    return Promise.resolve();
  }

  // Test helper
  seed(users: User[]): void {
    this.users = [...users];
  }
}
