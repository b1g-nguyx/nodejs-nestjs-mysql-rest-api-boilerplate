import { IPasswordHasher } from '../../src/core/services/password-hasher.interface.js';

export class MockPasswordHasher implements IPasswordHasher {
  async hash(password: string): Promise<string> {
    return Promise.resolve(`hashed_${password}`);
  }

  async compare(password: string, hashedPassword: string): Promise<boolean> {
    return Promise.resolve(hashedPassword === `hashed_${password}`);
  }
}
