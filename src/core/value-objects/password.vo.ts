import { DomainException } from '../exceptions/domain.exception.js';

import { ApiMessageFail } from '../../shared/enums/api-message.enum.js';

export class Password {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(password: string): Password {
    const errors = Password.validate(password);
    if (errors.length > 0) {
      throw new DomainException(ApiMessageFail.BAD_REQUEST);
    }
    return new Password(password);
  }

  static fromHashed(hashedPassword: string): Password {
    return new Password(hashedPassword);
  }

  static validate(password: string): string[] {
    const errors: string[] = [];
    if (!password || password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    if (password && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (password && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (password && !/[0-9]/.test(password)) {
      errors.push('Password must contain at least one digit');
    }
    return errors;
  }

  getValue(): string {
    return this.value;
  }

  toString(): string {
    return '********';
  }
}
