import { Email } from '../../../src/core/value-objects/email.vo.js';
import { DomainException } from '../../../src/core/exceptions/domain.exception.js';

describe('Email Value Object', () => {
  it('should create a valid email', () => {
    const email = Email.create('test@example.com');
    expect(email.getValue()).toBe('test@example.com');
  });

  it('should normalize email to lowercase', () => {
    const email = Email.create('Test@Example.COM');
    expect(email.getValue()).toBe('test@example.com');
  });

  it('should trim whitespace', () => {
    const email = Email.create('  test@example.com  ');
    expect(email.getValue()).toBe('test@example.com');
  });

  it('should throw DomainException for invalid email', () => {
    expect(() => Email.create('invalid')).toThrow(DomainException);
    expect(() => Email.create('')).toThrow(DomainException);
    expect(() => Email.create('missing@')).toThrow(DomainException);
  });

  it('should compare equality correctly', () => {
    const email1 = Email.create('test@example.com');
    const email2 = Email.create('test@example.com');
    const email3 = Email.create('other@example.com');
    expect(email1.equals(email2)).toBe(true);
    expect(email1.equals(email3)).toBe(false);
  });

  it('should return masked string from toString', () => {
    const email = Email.create('test@example.com');
    expect(email.toString()).toBe('test@example.com');
  });
});
