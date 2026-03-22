import { User } from '../../../src/core/entities/user.entity.js';
import { UserRole } from '../../../src/shared/enums/user-role.enum.js';
import { OAuthProvider } from '../../../src/shared/enums/oauth-provider.enum.js';

describe('User Entity', () => {
  describe('create', () => {
    it('should create a user with valid data', () => {
      const user = User.create({
        id: 'test-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'StrongPass1',
      });

      expect(user.id).toBe('test-id');
      expect(user.firstName).toBe('John');
      expect(user.lastName).toBe('Doe');
      expect(user.email.getValue()).toBe('john@example.com');
      expect(user.role).toBe(UserRole.USER);
      expect(user.isActive).toBe(true);
      expect(user.oauthProvider).toBeNull();
    });

    it('should create a user with admin role', () => {
      const user = User.create({
        id: 'test-id',
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@example.com',
        password: 'StrongPass1',
        role: UserRole.ADMIN,
      });

      expect(user.role).toBe(UserRole.ADMIN);
    });
  });

  describe('createOAuthUser', () => {
    it('should create an OAuth user without password', () => {
      const user = User.createOAuthUser({
        id: 'oauth-id',
        firstName: 'Google',
        lastName: 'User',
        email: 'google@example.com',
        oauthProvider: OAuthProvider.GOOGLE,
        oauthId: 'google-123',
      });

      expect(user.password).toBeNull();
      expect(user.oauthProvider).toBe(OAuthProvider.GOOGLE);
      expect(user.oauthId).toBe('google-123');
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute a user from persisted data', () => {
      const now = new Date();
      const user = User.reconstitute({
        id: 'recon-id',
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane@example.com',
        password: '$2b$12$hashedpassword',
        role: UserRole.USER,
        oauthProvider: null,
        oauthId: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });

      expect(user.id).toBe('recon-id');
      expect(user.password?.getValue()).toBe('$2b$12$hashedpassword');
      expect(user.createdAt).toBe(now);
    });
  });

  describe('updateProfile', () => {
    it('should return a new user with updated fields', () => {
      const user = User.create({
        id: 'test-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'StrongPass1',
      });

      const updated = user.updateProfile({ firstName: 'Jane' });
      expect(updated.firstName).toBe('Jane');
      expect(updated.lastName).toBe('Doe');
      expect(updated.id).toBe(user.id);
    });
  });

  describe('deactivate', () => {
    it('should return a deactivated user', () => {
      const user = User.create({
        id: 'test-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'StrongPass1',
      });

      const deactivated = user.deactivate();
      expect(deactivated.isActive).toBe(false);
      expect(deactivated.id).toBe(user.id);
    });
  });

  describe('fullName', () => {
    it('should return the full name', () => {
      const user = User.create({
        id: 'test-id',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        password: 'StrongPass1',
      });

      expect(user.fullName).toBe('John Doe');
    });
  });
});
