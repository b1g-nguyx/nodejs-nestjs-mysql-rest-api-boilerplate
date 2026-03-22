import { Password } from '../../../src/core/value-objects/password.vo.js';
import { DomainException } from '../../../src/core/exceptions/domain.exception.js';

describe('Password Value Object', () => {
  it('should create a valid password', () => {
    const password = Password.create('StrongPass1');
    expect(password.getValue()).toBe('StrongPass1');
  });

  it('should throw for password shorter than 8 characters', () => {
    expect(() => Password.create('Short1A')).toThrow(DomainException);
  });

  it('should throw for password without uppercase', () => {
    expect(() => Password.create('nouppercase1')).toThrow(DomainException);
  });

  it('should throw for password without lowercase', () => {
    expect(() => Password.create('NOLOWERCASE1')).toThrow(DomainException);
  });

  it('should throw for password without digit', () => {
    expect(() => Password.create('NoDigitsHere')).toThrow(DomainException);
  });

  it('should create from hashed value without validation', () => {
    const hashed = Password.fromHashed('$2b$12$somehash');
    expect(hashed.getValue()).toBe('$2b$12$somehash');
  });

  it('should mask toString output', () => {
    const password = Password.create('StrongPass1');
    expect(password.toString()).toBe('********');
  });

  it('should return validation errors', () => {
    const errors = Password.validate('weak');
    expect(errors.length).toBeGreaterThan(0);
  });
});
