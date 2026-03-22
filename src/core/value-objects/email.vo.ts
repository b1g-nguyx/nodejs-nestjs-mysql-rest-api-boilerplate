import { DomainException } from '../exceptions/domain.exception.js';

import { ApiMessageFail } from '../../shared/enums/api-message.enum.js';

export class Email {
  private readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static create(email: string): Email {
    const normalized = email?.trim()?.toLowerCase();
    if (!normalized || !Email.isValid(normalized)) {
      throw new DomainException(ApiMessageFail.BAD_REQUEST);
    }
    return new Email(normalized);
  }

  static isValid(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  getValue(): string {
    return this.value;
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
